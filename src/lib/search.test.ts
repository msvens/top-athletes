import { describe, expect, it } from 'vitest';
import { matchesQuery } from './search';

describe('matchesQuery', () => {
	it('ignores case and accents', () => {
		expect(matchesQuery('sjostrom', 'Sarah Sjöström')).toBe(true);
		expect(matchesQuery('ZELEZNY', 'Jan Železný')).toBe(true);
		expect(matchesQuery('Sjöström', 'Sarah Sjostrom')).toBe(true);
	});

	it('needs every word, in any of the texts', () => {
		expect(matchesQuery('lionel mes', 'Lionel Messi')).toBe(true);
		expect(matchesQuery('lionel ronaldo', 'Lionel Messi')).toBe(false);
		expect(matchesQuery('sver', 'Sweden', 'Sverige', 'SWE')).toBe(true);
	});

	it('matches everything when the query is blank', () => {
		expect(matchesQuery('  ', 'Anyone')).toBe(true);
	});
});
