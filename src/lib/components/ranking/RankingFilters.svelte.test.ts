import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { language } from '$lib/stores/language.svelte';
import { rankingAthlete as athlete } from '$lib/model/fixtures';
import { DEFAULT_FILTERS, type Filters } from '$lib/ranking/types';
import RankingFilters from './RankingFilters.svelte';

const athletes = [
	athlete('a', { sport: 'tennis', countries: ['SWE'], career: { start: 1975, end: 1990 } }),
	athlete('b', { sport: 'golf', countries: ['URS', 'RUS'], career: { start: 2001, end: null } })
];
const sports = {
	tennis: {
		id: 'tennis',
		name: { en: 'Tennis', sv: 'Tennis' },
		category: 'other' as const,
		regional: false
	},
	golf: {
		id: 'golf',
		name: { en: 'Golf', sv: 'Golf' },
		category: 'other' as const,
		regional: false
	}
};
const countries = {
	SWE: { en: 'Sweden', sv: 'Sverige' },
	URS: { en: 'Soviet Union', sv: 'Sovjetunionen' },
	RUS: { en: 'Russia', sv: 'Ryssland' }
};

function setup() {
	const filters: Filters = $state({ ...DEFAULT_FILTERS });
	render(RankingFilters, {
		props: { filters, athletes, sports, countries, currentYear: 2026 }
	});
	return filters;
}

describe('RankingFilters', () => {
	beforeEach(() => language.set('en'));

	it('narrows to a country picked by typing in the search box', async () => {
		const filters = setup();
		await userEvent.click(screen.getByRole('button', { name: 'All countries' }));
		await userEvent.type(screen.getByRole('textbox'), 'rus');
		expect(screen.getAllByRole('option').map((o) => o.textContent?.trim())).toEqual(['Russia RUS']);
		await userEvent.click(screen.getByRole('option'));
		expect(filters.country).toBe('RUS');
	});

	it('offers the decades from now back to the earliest career', async () => {
		setup();
		await userEvent.click(screen.getByRole('button', { name: 'All decades' }));
		const labels = screen.getAllByRole('option').map((o) => o.textContent?.trim());
		expect(labels).toEqual(['All decades', '2020s', '2010s', '2000s', '1990s', '1980s', '1970s']);
	});

	it('includes or leaves out regional sports, a filter rather than a dial', async () => {
		const filters = setup();
		expect(filters.regional).toBe(true);
		await userEvent.click(screen.getByRole('checkbox', { name: 'Include regional sports' }));
		expect(filters.regional).toBe(false);
	});
});
