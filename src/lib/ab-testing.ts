/**
 * Lightweight, dependency-free A/B testing harness.
 *
 * Variant assignment is deterministic: a stable visitor id is hashed together
 * with the experiment key, so a given visitor always lands in the same bucket
 * across sessions and reloads (until the experiment definition changes).
 *
 * Nothing here requires a network connection. Exposure and conversion events
 * are buffered locally and, if `VITE_AB_EVENTS_URL` is configured, flushed to
 * that endpoint via `navigator.sendBeacon` (best effort, non-blocking).
 */

export interface ExperimentVariant {
  /** Stable identifier for the variant, e.g. "control" | "treatment". */
  id: string;
  /**
   * Relative traffic weight. Weights are normalised across the variant list,
   * so [1, 1] is a 50/50 split and [3, 1] is a 75/25 split. Defaults to 1.
   */
  weight?: number;
}

export interface Experiment {
  /** Unique, stable key. Changing it re-buckets everyone. */
  key: string;
  variants: ExperimentVariant[];
}

export interface AbEvent {
  type: "exposure" | "conversion";
  experiment: string;
  variant: string;
  /** Optional goal name for conversion events, e.g. "cta_click". */
  goal?: string;
  /** Optional numeric value attached to the event, e.g. revenue. */
  value?: number;
  visitorId: string;
  timestamp: number;
}

const VISITOR_STORAGE_KEY = "ab.visitor";
const ASSIGNMENT_PREFIX = "ab.assign.";
const EXPOSURE_PREFIX = "ab.exposed.";

const EVENTS_URL = (import.meta.env.VITE_AB_EVENTS_URL as string | undefined) ?? "";

const memoryStore = new Map<string, string>();

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore.has(key) ? (memoryStore.get(key) as string) : null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    memoryStore.set(key, value);
  }
}

/** FNV-1a: a small, fast, well-distributed 32-bit string hash. */
function hash32(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  // Coerce to an unsigned 32-bit integer.
  return h >>> 0;
}

function randomId(): string {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
      return crypto.randomUUID();
    }
  } catch {
    /* fall through */
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Returns the stable visitor id, creating and persisting one on first call.
 * The id is anonymous and never contains PII.
 */
export function getVisitorId(): string {
  let id = safeGet(VISITOR_STORAGE_KEY);
  if (!id) {
    id = randomId();
    safeSet(VISITOR_STORAGE_KEY, id);
  }
  return id;
}

/**
 * Deterministically assigns (and caches) a variant for the current visitor.
 * The assignment is a pure function of the visitor id and the experiment
 * definition, so it is stable across reloads and safe for SSR-free hydration.
 */
export function assignVariant(experiment: Experiment): string {
  const { key, variants } = experiment;
  if (!variants.length) {
    throw new Error(`Experiment "${key}" has no variants`);
  }

  const cacheKey = ASSIGNMENT_PREFIX + key;
  const cached = safeGet(cacheKey);
  if (cached && variants.some((v) => v.id === cached)) {
    return cached;
  }

  const visitorId = getVisitorId();
  const totalWeight = variants.reduce((sum, v) => sum + Math.max(0, v.weight ?? 1), 0);
  // Map the hash into the [0, totalWeight) interval with good uniformity.
  const bucket = (hash32(`${visitorId}:${key}`) / 0x100000000) * totalWeight;

  let cursor = 0;
  let chosen = variants[variants.length - 1].id;
  for (const variant of variants) {
    cursor += Math.max(0, variant.weight ?? 1);
    if (bucket < cursor) {
      chosen = variant.id;
      break;
    }
  }

  safeSet(cacheKey, chosen);
  return chosen;
}

function flushEvent(event: AbEvent): void {
  // Always surface events on the client so they can be picked up by any
  // analytics listener without coupling this module to a specific vendor.
  try {
    window.dispatchEvent(new CustomEvent<AbEvent>("ab:event", { detail: event }));
  } catch {
    /* CustomEvent unsupported; ignore */
  }

  if (!EVENTS_URL) return;
  try {
    const body = JSON.stringify(event);
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      navigator.sendBeacon(EVENTS_URL, new Blob([body], { type: "application/json" }));
    } else if (typeof fetch === "function") {
      void fetch(EVENTS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      }).catch(() => undefined);
    }
  } catch {
    /* best effort; never let analytics break the UI */
  }
}

/**
 * Records that the visitor was exposed to a variant. De-duplicated per
 * experiment per visitor so repeated renders emit at most one exposure.
 */
export function trackExposure(experiment: string, variant: string): void {
  const dedupeKey = EXPOSURE_PREFIX + experiment;
  if (safeGet(dedupeKey) === variant) return;
  safeSet(dedupeKey, variant);
  flushEvent({
    type: "exposure",
    experiment,
    variant,
    visitorId: getVisitorId(),
    timestamp: Date.now(),
  });
}

/**
 * Records a conversion for an experiment, e.g. when the visitor completes the
 * goal the experiment is optimising for.
 */
export function trackConversion(
  experiment: string,
  variant: string,
  goal?: string,
  value?: number,
): void {
  flushEvent({
    type: "conversion",
    experiment,
    variant,
    goal,
    value,
    visitorId: getVisitorId(),
    timestamp: Date.now(),
  });
}
