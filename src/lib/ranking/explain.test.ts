import { describe, expect, it } from 'vitest';
import { rankingAthlete as athlete } from '$lib/model/fixtures';
import type { Dimension } from '$lib/model/score';
import { DEFAULT_SETTINGS } from '$lib/model/settings';
import { bands, bandStarts, rowDrivers } from './explain';
import type { RankingRow } from './ranking';

function row(slug: string, rank: number, values: Partial<Record<Dimension, number>>, sport = 'x') {
	const v = { D: 50, P: 50, B: 50, E: 50, C: 50, ...values };
	return {
		athlete: athlete(slug, { sport }),
		rank,
		change: 0,
		total: 0,
		values: v
	} as RankingRow;
}

describe('rowDrivers', () => {
	const rows = [
		row('rich', 1, { E: 90, B: 20 }),
		row('mid', 2, {}),
		row('global', 3, { E: 10, B: 80 })
	];

	const withMoney = { ...DEFAULT_SETTINGS, weights: { ...DEFAULT_SETTINGS.weights, E: 20 } };

	it('names the dimensions well above and below the shown average', () => {
		const d = rowDrivers(rows, withMoney);
		expect(d.get('rich')).toEqual({ lifted: ['E'], heldBack: ['B'] });
		expect(d.get('mid')).toEqual({ lifted: [], heldBack: [] });
		expect(d.get('global')).toEqual({ lifted: ['B'], heldBack: ['E'] });
	});

	it('ignores dimensions that are switched off (money is off by default)', () => {
		expect(rowDrivers(rows, DEFAULT_SETTINGS).get('rich')).toEqual({ lifted: [], heldBack: ['B'] });
	});
});

describe('bands', () => {
	it('uses bands of 25 up to rank 100, then 100', () => {
		expect(bandStarts(30)).toEqual([1, 26]);
		expect(bandStarts(250)).toEqual([1, 26, 51, 76, 101, 201]);
	});

	it('describes a band against the whole list, with its most common sports', () => {
		const rows = Array.from({ length: 30 }, (_, i) =>
			i < 25
				? row(`a${i}`, i + 1, { P: 90 }, i < 20 ? 'football' : 'tennis')
				: row(`b${i}`, i + 1, { P: 10 }, 'squash')
		);
		const [top, rest] = bands(rows, DEFAULT_SETTINGS);
		expect([top.from, top.to, rest.from, rest.to]).toEqual([1, 25, 26, 30]);
		expect(top.sports).toEqual(['football', 'tennis']);
		expect(top.lifted).toEqual(['P']);
		expect(rest.heldBack).toEqual(['P']);
	});

	it('says nothing about a band that is the whole list', () => {
		const [only] = bands([row('a', 1, { P: 90 }), row('b', 2, { P: 10 })], DEFAULT_SETTINGS);
		expect(only).toMatchObject({ from: 1, to: 2, lifted: [], heldBack: [] });
	});
});
