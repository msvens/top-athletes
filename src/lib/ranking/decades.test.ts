import { describe, expect, it } from 'vitest';
import { rankingAthlete as athlete } from '$lib/model/fixtures';
import { decadeFromSlug, decadeSlug, decadeTable } from './decades';

describe('decade slugs', () => {
	it('round-trip and reject anything else', () => {
		expect(decadeSlug(1990)).toBe('1990s');
		expect(decadeFromSlug('1990s')).toBe(1990);
		expect(decadeFromSlug('1995s')).toBeNull();
		expect(decadeFromSlug('nineties')).toBeNull();
	});
});

describe('decadeTable', () => {
	it('lists the decades each career overlaps, newest first, with the best athlete', () => {
		const athletes = [
			athlete('old', { career: { start: 1985, end: 1999 } }),
			athlete('now', { career: { start: 2015, end: null }, gender: 'f' })
		];
		const rows = decadeTable(athletes, { now: 1, old: 2 }, 2026);
		expect(rows.map((r) => [r.slug, r.athletes, r.best.slug])).toEqual([
			['2020s', 1, 'now'],
			['2010s', 1, 'now'],
			['1990s', 1, 'old'],
			['1980s', 1, 'old']
		]);
	});
});
