import { describe, expect, it } from 'vitest';
import { rankingAthlete as athlete, sport, sportValues } from '$lib/model/fixtures';
import { buildContext } from '$lib/model/score';
import { DEFAULT_SETTINGS } from '$lib/model/settings';
import { buildRows } from './ranking';
import { DEFAULT_FILTERS, type SportInfo } from './types';

const rich = sport('rich', sportValues(1e6, 20, 2e7), { regional: true });
const poor = sport('poor', sportValues(2.5e8, 200, 2e4));
const ctx = buildContext([rich, poor], 2026);
const sports: Record<string, SportInfo> = {
	rich: { id: 'rich', name: rich.name, category: 'other', regional: true },
	poor: { id: 'poor', name: poor.name, category: 'other', regional: false }
};

const athletes = [
	athlete('money', { sport: 'rich' }),
	athlete('global', { sport: 'poor' }),
	athlete('woman', { sport: 'poor', gender: 'f', peak: 70, longevity: 70 })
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
});
