import { describe, expect, it } from 'vitest';
import { asSwitch, inertLevers } from './levers';
import { DEFAULT_SETTINGS } from './settings';

const w = (weights: Partial<typeof DEFAULT_SETTINGS.weights>) => ({
	...DEFAULT_SETTINGS,
	weights: { ...DEFAULT_SETTINGS.weights, ...weights }
});

describe('inertLevers', () => {
	it('flags the era correction while money is off (the default)', () => {
		expect([...inertLevers(DEFAULT_SETTINGS)]).toEqual(['eraCorrection']);
	});

	it('flags field depth once pool and reach are both off, and peak balance with dominance off', () => {
		expect(inertLevers(w({ P: 0, B: 0 })).has('fieldDepth')).toBe(true);
		expect(inertLevers(w({ P: 0, B: 10 })).has('fieldDepth')).toBe(false);
		expect(inertLevers(w({ D: 0, E: 20 }))).toEqual(new Set(['peakBalance']));
	});
});

describe('asSwitch', () => {
	it('snaps any older partial value to on or off', () => {
		expect([0, 0.2, 0.5, 0.8, 1].map(asSwitch)).toEqual([0, 0, 1, 1, 1]);
	});
});
