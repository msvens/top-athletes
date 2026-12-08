/**
 * Which levers do something at the current settings. Some only act through others: field depth
 * discounts player pool and reach, the era correction adjusts money, and peak vs longevity is how
 * dominance is measured. When the lever they act through is off, moving them changes nothing,
 * and the controls say so.
 */
import type { Settings } from './settings';

export type Lever = 'peakBalance' | 'eraCorrection' | 'fieldDepth';

export function inertLevers(s: Settings): Set<Lever> {
	const inert = new Set<Lever>();
	if (s.weights.D === 0) inert.add('peakBalance');
	if (s.weights.E === 0) inert.add('eraCorrection');
	if (s.weights.P === 0 && s.weights.B === 0) inert.add('fieldDepth');
	return inert;
}

/** Era correction and field depth are switches: on (1) or off (0). Snaps any older value. */
export const asSwitch = (x: number) => (x >= 0.5 ? 1 : 0);
