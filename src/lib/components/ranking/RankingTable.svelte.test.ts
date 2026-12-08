import { render, screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import { language } from '$lib/stores/language.svelte';
import { rankingAthlete as athlete } from '$lib/model/fixtures';
import type { RankingRow } from '$lib/ranking/ranking';
import RankingTable from './RankingTable.svelte';

const zero = { D: 0, P: 0, B: 0, E: 0, C: 0 };
const row = (slug: string, rank: number, change: number): RankingRow => ({
	athlete: athlete(slug, { sport: 'test', countries: ['SWE'] }),
	rank,
	overallRank: rank,
	tied: false,
	change,
	total: 90 - rank,
	values: zero
});

const props = {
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

describe('RankingTable', () => {
	beforeEach(() => language.set('en'));

	it('shows name, sport and country in the page language, linking to the athlete', () => {
		language.set('sv');
		render(RankingTable, { ...props, rows: [row('anna', 1, 0)] });
		expect(screen.getByRole('link', { name: 'anna' })).toHaveAttribute('href', '/athletes/anna');
		expect(screen.getAllByText('Testidrott').length).toBeGreaterThan(0);
		expect(screen.getByRole('img', { name: 'Sverige' })).toBeInTheDocument();
		// The summary lives on the athlete page, not in the table.
		expect(screen.queryByText('anna vann')).not.toBeInTheDocument();
	});

	it('shows only the latest country', () => {
		const moved = { ...row('anna', 1, 0) };
		moved.athlete = { ...moved.athlete, countries: ['URS', 'SWE'] };
		render(RankingTable, { ...props, rows: [moved] });
		expect(screen.getByRole('img', { name: 'Sweden' })).toBeInTheDocument();
		expect(screen.queryByText('URS')).not.toBeInTheDocument();
	});

	it('shows the overall rank in brackets when the list is filtered', () => {
		const r = { ...row('anna', 1, 0), overallRank: 17 };
		const { unmount } = render(RankingTable, { ...props, rows: [r] });
		expect(screen.queryByText('(17)')).not.toBeInTheDocument();
		unmount();
		render(RankingTable, { ...props, rows: [r], filtered: true });
		expect(screen.getByText('(17)')).toBeInTheDocument();
	});

	it('marks a shared rank with an equals sign', () => {
		render(RankingTable, { ...props, rows: [{ ...row('anna', 2, 0), tied: true }] });
		expect(screen.getByText('T2')).toBeInTheDocument();
	});

	it('announces movement against the default ranking', () => {
		render(RankingTable, { ...props, rows: [row('up', 1, 3), row('down', 2, -2)] });
		expect(screen.getByText('Up 3 from the default ranking')).toBeInTheDocument();
		expect(screen.getByText('Down 2 from the default ranking')).toBeInTheDocument();
	});

	it('says so when nothing matches', () => {
		render(RankingTable, { ...props, rows: [] });
		expect(screen.getByText('No athletes match these filters.')).toBeInTheDocument();
	});
});
