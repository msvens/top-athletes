import { describe, expect, it } from 'vitest';
import { athlete, sport, sportValues } from './fixtures';
import type { Athlete, Dataset, Sport } from './schema';
import { crossCheck } from './validate';

function dataset(
	athletes: Athlete[],
	sports: Sport[] = [sport('test', sportValues(1e6, 100, 1e5))]
): Dataset {
	return {
		sports,
		countries: { SWE: { en: 'Sweden', sv: 'Sverige' } },
		athletes: athletes.map((a) => ({ file: `${a.slug}.json`, athlete: a }))
	};
}

describe('crossCheck', () => {
	it('accepts a consistent dataset', () => {
		expect(crossCheck(dataset([athlete('a'), athlete('bb')]))).toEqual([]);
	});

	it('flags a file name that does not match the slug', () => {
		const d = dataset([athlete('a')]);
		d.athletes[0].file = 'other.json';
		expect(crossCheck(d)).toEqual([expect.stringContaining('should be a.json')]);
	});

	it('flags duplicate Wikidata ids and slugs', () => {
		const problems = crossCheck(dataset([athlete('a', { id: 'Q1' }), athlete('b', { id: 'Q1' })]));
		expect(problems).toEqual([expect.stringContaining('duplicate Wikidata id Q1')]);
		const d = dataset([athlete('a', { id: 'Q1' }), athlete('a', { id: 'Q2' })]);
		expect(crossCheck(d)).toEqual([expect.stringContaining('duplicate slug')]);
	});

	it('flags an unknown sport and a sport without values for the gender', () => {
		expect(crossCheck(dataset([athlete('a', { sport: 'nope' })]))).toEqual([
			expect.stringContaining('unknown sport "nope"')
		]);
		const menOnly = sport('test', sportValues(1e6, 100, 1e5), {
			values: { m: sportValues(1e6, 100, 1e5) }
		});
		expect(crossCheck(dataset([athlete('a', { gender: 'f' })], [menOnly]))).toEqual([
			expect.stringContaining('no values for gender "f"')
		]);
	});

	it('flags unknown countries and a career ending before it starts', () => {
		const a = athlete('a', { countries: ['XXX'], career: { start: 2000, end: 1990 } });
		expect(crossCheck(dataset([a]))).toEqual([
			expect.stringContaining('unknown country code "XXX"'),
			expect.stringContaining('ends (1990) before it starts (2000)')
		]);
	});

	it('flags a "sourced" value without sources', () => {
		const values = sportValues(1e6, 100, 1e5);
		values.nations.confidence = 'sourced';
		expect(crossCheck(dataset([], [sport('test', values)]))).toEqual([
			expect.stringContaining('test.m.nations is "sourced" but has no sources'),
			expect.stringContaining('test.f.nations is "sourced" but has no sources')
		]);
	});
});
