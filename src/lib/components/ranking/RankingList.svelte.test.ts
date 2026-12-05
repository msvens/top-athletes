import { render, screen, within } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { rankingAthlete as athlete } from '$lib/model/fixtures';
import { DEFAULT_SETTINGS } from '$lib/model/settings';
import type { RankingRow } from '$lib/ranking/ranking';
import RankingList from './RankingList.svelte';

const zero = { D: 0, P: 0, B: 0, E: 0, C: 0 };
const row = (slug: string, rank: number, change: number): RankingRow => ({
	athlete: athlete(slug, { sport: 'test', countries: ['SWE'] }),
	rank,
	change,
	total: 90 - rank,
	values: zero
});

const props = {
	settings: DEFAULT_SETTINGS,
	sports: {
		test: {
			id: 'test',
			name: { en: 'Test sport', sv: 'Testidrott' },
			category: 'other' as const,
			regional: false
		}
	},
	countries: { SWE: { en: 'Sweden', sv: 'Sverige' } }
};

describe('RankingList', () => {
	it('shows name, sport, country and summary in the page language', () => {
		render(RankingList, { ...props, rows: [row('anna', 1, 0)], lang: 'sv' });
		const item = screen.getByRole('listitem');
		expect(within(item).getByRole('heading', { name: 'anna' })).toBeInTheDocument();
		expect(item).toHaveTextContent('Testidrott · Sverige');
		expect(within(item).getByText('anna vann')).toBeInTheDocument();
	});

	it('announces movement against the default ranking', () => {
		render(RankingList, { ...props, rows: [row('up', 1, 3), row('down', 2, -2)], lang: 'en' });
		expect(screen.getByText('Up 3 from the default ranking')).toBeInTheDocument();
		expect(screen.getByText('Down 2 from the default ranking')).toBeInTheDocument();
	});

	it('explains what lifts and holds back an athlete, in words', () => {
		const rich = { ...row('rich', 1, 0), values: { D: 50, P: 50, B: 20, E: 90, C: 0 } };
		const global = { ...row('global', 2, 0), values: { D: 50, P: 50, B: 80, E: 10, C: 0 } };
		// Money is off by default; switch it on so it can be named.
		const settings = { ...DEFAULT_SETTINGS, weights: { ...DEFAULT_SETTINGS.weights, E: 20 } };
		render(RankingList, {
			...props,
			settings,
			rows: [rich, global],
			lang: 'en',
			explainMoves: true
		});
		expect(screen.getByText('Lifted by money · held back by global reach')).toBeInTheDocument();
		expect(screen.getByText('Lifted by global reach · held back by money')).toBeInTheDocument();
	});

	it('leaves the explanation to the written summary for the default ranking', () => {
		const rich = { ...row('rich', 1, 0), values: { D: 50, P: 50, B: 20, E: 90, C: 0 } };
		const global = { ...row('global', 2, 0), values: { D: 50, P: 50, B: 80, E: 10, C: 0 } };
		render(RankingList, { ...props, rows: [rich, global], lang: 'en' });
		expect(screen.queryByText(/Lifted by/)).not.toBeInTheDocument();
	});

	it('says so when nothing matches', () => {
		render(RankingList, { ...props, rows: [], lang: 'en' });
		expect(screen.getByText('No athletes match these filters.')).toBeInTheDocument();
	});
});
