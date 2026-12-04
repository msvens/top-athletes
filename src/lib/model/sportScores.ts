/**
 * Raw sport measurements → 0–100 scores. The bounds are the calibration knobs; see
 * data/rubric.md for what each raw number measures.
 */
import type { SportValues } from './schema';

/** Practitioners: log scale, 100k people → 0, 250M → 100. */
export const PRACTITIONERS = { min: 1e5, max: 2.5e8 };
/** Nations: linear, capped at 200 (essentially every country). */
export const NATIONS_MAX = 200;
/** Earnings of ~#50 athlete: log scale, $20k → 0, $20M → 100. */
export const EARNINGS = { min: 2e4, max: 2e7 };

const clamp = (x: number) => Math.min(100, Math.max(0, x));

function logScale(value: number, { min, max }: { min: number; max: number }): number {
	return clamp((100 * Math.log(value / min)) / Math.log(max / min));
}

export interface SportScores {
	P: number;
	B: number;
	E: number;
}

export function sportScores(values: SportValues): SportScores {
	return {
		P: logScale(values.practitioners.value, PRACTITIONERS),
		B: clamp((100 * values.nations.value) / NATIONS_MAX),
		E: logScale(values.earnings.value, EARNINGS)
	};
}
