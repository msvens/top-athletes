import { describe, expect, it } from 'vitest';
import { athlete, sport, sportValues } from '../../src/lib/model/fixtures';
import { coverage, coverageText, eraOf } from './coverage';

describe('eraOf', () => {
	it('buckets by career midpoint, running active careers to now', () => {
		expect(eraOf({ start: 1920, end: 1932 }, 2026)).toBe('pre-1950');
		expect(eraOf({ start: 1956, end: 1977 }, 2026)).toBe('1950-1979');
		expect(eraOf({ start: 1984, end: 2003 }, 2026)).toBe('1980-1999');
		expect(eraOf({ start: 2004, end: null }, 2026)).toBe('2000-');
	});
});

describe('coverage', () => {
	const v = sportValues(1e6, 100, 1e5);
	const c = coverage(
		[
			athlete('a', { sport: 'football' }),
			athlete('b', { sport: 'football', gender: 'f' }),
			athlete('c', { sport: 'tennis', career: { start: 1960, end: 1975 } })
		],
		[sport('football', v), sport('tennis', v), sport('judo', v)],
		2026
	);

	it('counts by gender, era and sport, and lists empty sports', () => {
		expect(c).toEqual({
			total: 3,
			byGender: { m: 2, f: 1 },
			byEra: { 'pre-1950': 0, '1950-1979': 1, '1980-1999': 0, '2000-': 2 },
			bySport: { football: { m: 1, f: 1 }, tennis: { m: 1, f: 0 } },
			emptySports: ['judo']
		});
	});

	it('renders a compact text report for the find step', () => {
		const text = coverageText(c, 500);
		expect(text).toContain('Target 500; have 3.');
		expect(text).toContain('(33% women)');
		expect(text).toContain('football 1m/1f, tennis 1m/0f');
		expect(text).toContain('no athletes yet: judo');
	});
});
