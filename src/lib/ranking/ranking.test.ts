import { describe, expect, it } from 'vitest';
import { rankingAthlete as athlete, sport, sportValues } from '$lib/model/fixtures';
import { buildContext, rankAthletes } from '$lib/model/score';
import { DEFAULT_SETTINGS } from '$lib/model/settings';
import { buildRows, isFiltered, rankWithTies, ranksAt } from './ranking';
import { DEFAULT_FILTERS, type SportInfo } from './types';

const rich = sport('rich', sportValues(1e6, 20, 2e7), { regional: true });
const poor = sport('poor', sportValues(2.5e8, 200, 2e4));
const ctx = buildContext([rich, poor], 2026);
const sports: Record<string, SportInfo> = {
	rich: { id: 'rich', name: rich.name, category: 'other', regional: true },
	poor: { id: 'poor', name: poor.name, category: 'other', regional: false }
};

const athletes = [
	athlete('money', { sport: 'rich', countries: ['USA'], career: { start: 2005, end: 2020 } }),
	athlete('global', {
		sport: 'poor',
		countries: ['URS', 'RUS'],
		career: { start: 1985, end: 1999 }
	}),
	athlete('woman', {
		sport: 'poor',
		gender: 'f',
		peak: 70,
		longevity: 70,
		countries: ['SWE'],
		career: { start: 1990, end: null }
	})
];

describe('buildRows', () => {
	it('ranks with no change under the default settings', () => {
		const rows = buildRows(athletes, DEFAULT_SETTINGS, DEFAULT_FILTERS, sports, ctx);
		expect(rows.map((r) => r.rank)).toEqual([1, 2, 3]);
		expect(rows.every((r) => r.change === 0)).toBe(true);
	});

	it('reports places gained and lost against the default ranking', () => {
		const noMoney = { ...DEFAULT_SETTINGS, weights: { ...DEFAULT_SETTINGS.weights, E: 0 } };
		const before = buildRows(athletes, DEFAULT_SETTINGS, DEFAULT_FILTERS, sports, ctx);
		const after = buildRows(athletes, noMoney, DEFAULT_FILTERS, sports, ctx);
		const rankOf = (rows: typeof after, slug: string) =>
			rows.find((r) => r.athlete.slug === slug)!.rank;
		for (const row of after) {
			expect(row.change).toBe(rankOf(before, row.athlete.slug) - row.rank);
		}
		expect(after[0].athlete.slug).toBe('global');
	});

	it('filters by gender and regional sports, ranking within what is shown', () => {
		const women = buildRows(
			athletes,
			DEFAULT_SETTINGS,
			{ ...DEFAULT_FILTERS, gender: 'f' },
			sports,
			ctx
		);
		expect(women.map((r) => [r.athlete.slug, r.rank])).toEqual([['woman', 1]]);
		const global = buildRows(
			athletes,
			DEFAULT_SETTINGS,
			{ ...DEFAULT_FILTERS, regional: false },
			sports,
			ctx
		);
		expect(global.map((r) => r.athlete.slug)).not.toContain('money');
	});

	it('gives every row its overall rank as well as its rank within the filter', () => {
		const women = buildRows(
			athletes,
			DEFAULT_SETTINGS,
			{ ...DEFAULT_FILTERS, gender: 'f' },
			sports,
			ctx
		);
		expect(women[0].rank).toBe(1);
		expect(women[0].overallRank).toBe(3);
	});

	it('filters by country, matching any country the athlete competed for', () => {
		const slugs = (country: string) =>
			buildRows(athletes, DEFAULT_SETTINGS, { ...DEFAULT_FILTERS, country }, sports, ctx).map(
				(r) => r.athlete.slug
			);
		expect(slugs('URS')).toEqual(['global']);
		expect(slugs('RUS')).toEqual(['global']);
		expect(slugs('SWE')).toEqual(['woman']);
	});

	it('filters by sport', () => {
		const rows = buildRows(
			athletes,
			DEFAULT_SETTINGS,
			{ ...DEFAULT_FILTERS, sport: 'rich' },
			sports,
			ctx
		);
		expect(rows.map((r) => r.athlete.slug)).toEqual(['money']);
	});

	it('filters by decade on any overlap with the career; active careers run to now', () => {
		const slugs = (decade: number) =>
			buildRows(athletes, DEFAULT_SETTINGS, { ...DEFAULT_FILTERS, decade }, sports, ctx)
				.map((r) => r.athlete.slug)
				.sort();
		expect(slugs(1980)).toEqual(['global']);
		expect(slugs(1990)).toEqual(['global', 'woman']);
		expect(slugs(2020)).toEqual(['money', 'woman']);
		expect(slugs(1970)).toEqual([]);
	});
});

describe('isFiltered', () => {
	it('is false for the defaults and true once anything narrows the list', () => {
		expect(isFiltered(DEFAULT_FILTERS)).toBe(false);
		expect(isFiltered({ ...DEFAULT_FILTERS, sport: 'x' })).toBe(true);
		expect(isFiltered({ ...DEFAULT_FILTERS, regional: false })).toBe(true);
	});
});

describe('rankWithTies', () => {
	const row = (slug: string, total: number) => ({ athlete: { slug, name: slug }, total });

	it('gives tied totals a shared competition rank and breaks the order by the default ranking', () => {
		const tieBreak = new Map([
			['z', 90],
			['a', 50],
			['m', 70]
		]);
		const ranked = rankWithTies(
			[row('a', 80), row('z', 80.04), row('top', 95), row('m', 70)],
			tieBreak
		);
		expect(ranked.map((r) => [r.athlete.slug, r.rank, r.tied])).toEqual([
			['top', 1, false],
			['z', 2, true],
			['a', 2, true],
			['m', 4, false]
		]);
	});
});

describe('ranksAt', () => {
	const total = Object.fromEntries(
		rankAthletes(athletes, DEFAULT_SETTINGS, ctx).map((r) => [r.athlete.slug, r.total])
	);

	it('ranks every athlete at the given settings, so other pages follow the visitor', () => {
		const balanced = ranksAt(athletes, DEFAULT_SETTINGS, ctx, total);
		expect(balanced.global).toBeLessThan(balanced.money);
		// Money only: the athlete from the rich sport moves ahead.
		const money = ranksAt(
			athletes,
			{ ...DEFAULT_SETTINGS, weights: { D: 50, P: 0, B: 0, E: 100, C: 0 } },
			ctx,
			total
		);
		expect(money.money).toBeLessThan(money.global);
		expect(Object.keys(money).sort()).toEqual(['global', 'money', 'woman']);
	});
});
