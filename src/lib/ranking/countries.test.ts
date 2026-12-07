import { describe, expect, it } from 'vitest';
import { rankingAthlete as athlete } from '$lib/model/fixtures';
import { countryBySlug, countrySlug, countryTable } from './countries';

const countries = {
	SWE: { en: 'Sweden', sv: 'Sverige' },
	URS: { en: 'Soviet Union', sv: 'Sovjetunionen' },
	RUS: { en: 'Russia', sv: 'Ryssland' }
};
const athletes = [
	athlete('anna', { countries: ['SWE'], gender: 'f' }),
	athlete('ivan', { countries: ['URS', 'RUS'] }),
	athlete('olle', { countries: ['SWE'] })
];
const rank = { ivan: 1, olle: 2, anna: 5 };

describe('country slugs', () => {
	it('use the English name and round-trip to the code', () => {
		expect(countrySlug('URS', countries)).toBe('soviet-union');
		expect(countryBySlug('soviet-union', athletes, countries)).toBe('URS');
		expect(countryBySlug('atlantis', athletes, countries)).toBeNull();
	});
});

describe('countryTable', () => {
	it('counts each athlete for every country they competed for, best country first', () => {
		const rows = countryTable(athletes, countries, rank);
		expect(rows.map((r) => [r.code, r.athletes, r.men, r.women, r.best.slug])).toEqual([
			['URS', 1, 1, 0, 'ivan'],
			['RUS', 1, 1, 0, 'ivan'],
			['SWE', 2, 1, 1, 'olle']
		]);
	});
});
