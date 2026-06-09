import type { Experiment } from "@/lib/ab-testing";

/**
 * Central registry of live experiments. Keeping definitions in one place makes
 * it easy to audit what is running and prevents key collisions.
 */
export const EXPERIMENTS = {
  /** Copy test on the primary hero call-to-action button. */
  heroCtaCopy: {
    key: "hero-cta-copy",
    variants: [{ id: "control" }, { id: "urgent" }],
  } satisfies Experiment,
} as const;
