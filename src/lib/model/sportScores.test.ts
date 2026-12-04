import { describe, expect, it } from 'vitest';
import { sportValues } from './fixtures';
import { sportScores } from './sportScores';

describe('sportScores', () => {
	it('maps the bounds to 0 and 100', () => {
		expect(sportScores(sportValues(1e5, 0.0001, 2e4))).toEqual({
			P: 0,
			B: expect.closeTo(0),
			E: 0
		});
		expect(sportScores(sportValues(2.5e8, 200, 2e7))).toEqual({ P: 100, B: 100, E: 100 });
	});

	it('clamps values outside the bounds', () => {
		const s = sportScores(sportValues(1e3, 250, 1e9));
		expect(s).toEqual({ P: 0, B: 100, E: 100 });
	});

	it('is logarithmic for practitioners: each 10x adds the same amount', () => {
		const a = sportScores(sportValues(1e6, 100, 1e5)).P;
		const b = sportScores(sportValues(1e7, 100, 1e5)).P;
		const c = sportScores(sportValues(1e8, 100, 1e5)).P;
		expect(b - a).toBeCloseTo(c - b);
	});
});
