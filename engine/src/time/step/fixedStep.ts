import type { iFixedStep } from './step.types';

// Supported qualification rates; not a final gameplay balance decision.
export function createFixedStep(tickRateHz: number): iFixedStep | undefined {
  if (tickRateHz !== 30 && tickRateHz !== 60 && tickRateHz !== 120) return undefined;
  return Object.freeze({ tickRateHz, dtSeconds: 1 / tickRateHz });
}
