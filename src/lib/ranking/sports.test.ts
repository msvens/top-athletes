import { describe, expect, it } from 'vitest';
import { rankingAthlete as athlete, sport, sportValues } from '$lib/model/fixtures';
import { buildContext } from '$lib/model/score';
import { sportDetail, sportsTable } from './sports';

const big = sport('big', sportValues(2.5e8, 200, 2e7));
const small = sport('small', sportValues(1e5, 10, 2e4));
const ctx = buildContext([big, small], 2026);
const athletes = [
	athlete('a', { sport: 'big' }),
	athlete('b', { sport: 'big' }),
	athlete('c', { sport: 'small' })
];

describe('sportsTable', () => {
	it('lists each sport × gender with values, biggest multiplier first', () => {
		const rows = sportsTable([small, big], athletes, ctx);
		expect(rows.map((r) => [r.id, r.gender, r.athletes])).toEqual([
			['big', 'm', 2],
			['big', 'f', 0],
			['small', 'm', 1],
			['small', 'f', 0]
		]);
		expect(rows[0].factor).toBeCloseTo(1);
		expect(rows[2].factor).toBeCloseTo(0.5125); // 10 nations still score 5 for reach
	});

	it('uses the visitor’s weights: with only dominance on, every sport keeps the whole score', () => {
		const rows = sportsTable([small, big], athletes, ctx, { D: 100, P: 0, B: 0, E: 0, C: 0 });
		expect(rows.every((r) => r.factor === 1)).toBe(true);
	});
});

describe('sportDetail', () => {
	it('lists the sport’s athletes in ranking order', () => {
		const rank = { a: 7, b: 3, c: 1 };
		const [men] = sportDetail(big, athletes, rank, ctx);
		expect(men.gender).toBe('m');
		expect(men.athletes.map((a) => [a.slug, a.rank])).toEqual([
			['b', 3],
			['a', 7]
		]);
	});
});
