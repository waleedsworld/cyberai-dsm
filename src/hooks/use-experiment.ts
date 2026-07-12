import { useCallback, useEffect, useMemo, useState } from "react";
import {
  assignVariant,
  trackConversion,
  trackExposure,
  type Experiment,
  type ExperimentVariant,
} from "@/lib/ab-testing";

export interface UseExperimentResult {
  /** The variant id assigned to the current visitor. */
  variant: string;
  /** True when `variant` equals the given id — handy for readable JSX. */
  isVariant: (id: string) => boolean;
  /** Report that the experiment's goal was reached for this visitor. */
  convert: (goal?: string, value?: number) => void;
}

/**
 * React hook for a single A/B experiment.
 *
 * Assignment is deterministic and computed once per mount. An exposure event
 * is emitted on mount (de-duplicated per visitor inside the harness), so
 * simply rendering a variant counts as an impression.
 *
 * @example
 * const { variant, convert } = useExperiment({
 *   key: "hero-cta-copy",
 *   variants: [{ id: "control" }, { id: "urgent" }],
 * });
 * const label = variant === "urgent" ? "Get Protected Now" : "Book Consultation";
 * return <Link onClick={() => convert("cta_click")}>{label}</Link>;
 */
export function useExperiment(experiment: Experiment): UseExperimentResult {
  // Freeze the definition for the lifetime of the mount so callers can pass an
  // inline object literal without re-triggering assignment on every render.
  const frozen = useMemo(
    () => experiment,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [experiment.key, serializeVariants(experiment.variants)],
  );

  const [variant] = useState(() => assignVariant(frozen));

  useEffect(() => {
    trackExposure(frozen.key, variant);
  }, [frozen.key, variant]);

  const isVariant = useCallback((id: string) => id === variant, [variant]);

  const convert = useCallback(
    (goal?: string, value?: number) => {
      trackConversion(frozen.key, variant, goal, value);
    },
    [frozen.key, variant],
  );

  return { variant, isVariant, convert };
}

function serializeVariants(variants: ExperimentVariant[]): string {
  return variants.map((v) => `${v.id}:${v.weight ?? 1}`).join("|");
}
