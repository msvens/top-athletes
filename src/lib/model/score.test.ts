import { describe, expect, it } from 'vitest';
import { athlete, sport, sportValues } from './fixtures';
import { buildContext, combine, eraModernity, scoreAthlete, sportFactor, stretch } from './score';
import { DEFAULT_SETTINGS, type Settings } from './settings';

// Three sports so the E baseline (median) is the middle one.
const rich = sport('rich', sportValues(2.5e8, 200, 2e7)); // E = 100
const mid = sport('mid', sportValues(2.5e8, 200, 6.3e5)); // E ≈ 50
const poor = sport('poor', sportValues(2.5e8, 200, 2e4)); // E = 0
const ctx = buildContext([rich, mid, poor], 2026);

const with_ = (patch: Partial<Settings>): Settings => ({ ...DEFAULT_SETTINGS, ...patch });

describe('scoreAthlete', () => {
	it('stays within 0–100', () => {
		const s = scoreAthlete(
			athlete('a', { sport: 'rich', peak: 100, longevity: 100 }),
			DEFAULT_SETTINGS,
			ctx
		);
		expect(s.total).toBeLessThanOrEqual(100);
		expect(s.total).toBeGreaterThan(0);
	});

	it('ranks by dominance alone when every sport weight is 0', () => {
		const settings = with_({ weights: { D: 1, P: 0, B: 0, E: 0, C: 0 }, peakBalance: 1 });
		const a = athlete('a', { sport: 'rich', peak: 80 });
		const b = athlete('b', { sport: 'poor', peak: 80 });
		expect(scoreAthlete(a, settings, ctx).total).toBeCloseTo(stretch(80));
		expect(scoreAthlete(b, settings, ctx).total).toBeCloseTo(stretch(80));
	});

	it('blends peak and longevity by the balance', () => {
		const settings = with_({ weights: { D: 1, P: 0, B: 0, E: 0, C: 0 }, peakBalance: 0.75 });
		const a = athlete('a', { sport: 'mid', peak: 100, longevity: 60 });
		expect(scoreAthlete(a, settings, ctx).values.D).toBeCloseTo(90);
	});

	it('ignores field depth when the slider is 0', () => {
		const thin = athlete('a', { sport: 'mid', depth: 20 });
		const full = athlete('b', { sport: 'mid', depth: 100 });
		expect(scoreAthlete(thin, DEFAULT_SETTINGS, ctx).total).toBeCloseTo(
			scoreAthlete(full, DEFAULT_SETTINGS, ctx).total
		);
	});

	it('discounts P and B by a thin field when the slider is on', () => {
		const s = scoreAthlete(
			athlete('a', { sport: 'mid', depth: 50 }),
			with_({ fieldDepth: 1 }),
			ctx
		);
		expect(s.values.P).toBeCloseTo(50);
		expect(s.values.B).toBeCloseTo(50);
	});
});

describe('era correction', () => {
	const oldCareer = { start: 1920, end: 1935 };

	it('pulls an old high-E athlete down to the baseline', () => {
		const s = scoreAthlete(
			athlete('a', { sport: 'rich', career: oldCareer }),
			DEFAULT_SETTINGS,
			ctx
		);
		expect(s.values.E).toBeCloseTo(ctx.eBaseline);
	});

	it('never lowers an old low-E athlete (it is a pull to the baseline, not a discount)', () => {
		const a = athlete('a', { sport: 'poor', career: oldCareer });
		const off = scoreAthlete(a, with_({ eraCorrection: 0 }), ctx);
		const on = scoreAthlete(a, DEFAULT_SETTINGS, ctx);
		expect(off.values.E).toBeCloseTo(0);
		expect(on.values.E).toBeGreaterThan(off.values.E);
	});

	it('leaves modern careers untouched', () => {
		const s = scoreAthlete(athlete('a', { sport: 'rich' }), DEFAULT_SETTINGS, ctx);
		expect(s.values.E).toBeCloseTo(100);
	});

	it('ramps between 1960 and 1990 on the career midpoint, using now for active careers', () => {
		expect(eraModernity({ start: 1950, end: 1960 }, 2026)).toBe(0);
		expect(eraModernity({ start: 1970, end: 1980 }, 2026)).toBeCloseTo(0.5);
		expect(eraModernity({ start: 2010, end: null }, 2026)).toBe(1);
	});
});

describe('combine', () => {
	const v = (D: number, P: number) => ({ D, P, B: P, E: 0, C: 0 });
	const w = { D: 50, P: 25, B: 25, E: 0, C: 0 };

	it('scales the athlete score by the sport, so a reachless sport halves it at k = 0.5', () => {
		expect(combine(v(100, 100), w)).toBeCloseTo(100);
		expect(combine(v(100, 0), w)).toBeCloseTo(50);
	});

	it('lets a clear dominance gap beat a big-sport bonus', () => {
		const bestOfSmallerSport = combine(v(95, 75), w);
		const goodInBiggestSport = combine(v(89, 100), w);
		expect(bestOfSmallerSport).toBeGreaterThan(goodInBiggestSport);
	});

	it('ranks by sport alone when the athlete weights are 0', () => {
		expect(combine(v(90, 40), { D: 0, P: 1, B: 1, E: 0, C: 0 })).toBeCloseTo(40);
	});

	it('stretches the top: 90 → 64, 100 → 100, 50 and below → 0', () => {
		expect(stretch(90)).toBeCloseTo(64);
		expect(stretch(100)).toBeCloseTo(100);
		expect(stretch(40)).toBe(0);
	});
});

describe('sportFactor', () => {
	const w = { D: 50, P: 25, B: 25, E: 0, C: 0 };

	it('runs from 1 − k for no reach to 1 for the biggest sport', () => {
		expect(sportFactor({ P: 100, B: 100, E: 0 }, w)).toBeCloseTo(1);
		expect(sportFactor({ P: 0, B: 0, E: 0 }, w)).toBeCloseTo(0.5);
		expect(sportFactor({ P: 60, B: 40, E: 0 }, w)).toBeCloseTo(0.75);
	});

	it('is 1 when the sport factors are switched off', () => {
		expect(sportFactor({ P: 10, B: 10, E: 10 }, { ...w, P: 0, B: 0 })).toBe(1);
	});
});
