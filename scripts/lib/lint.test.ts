import { describe, expect, it } from 'vitest';
import { athlete } from '../../src/lib/model/fixtures';
import { lintAgainstWikidata, lintAthlete } from './lint';
import type { PersonSummary } from './wikidataParse';

const good = athlete('anna', {
	summary: {
		en: 'Won ten world titles in a row in a sport practised in every nation, though it pays little.',
		sv: 'Vann tio raka VM-titlar i en idrott som utövas i alla länder, även om den betalar lite.'
	},
	achievements: [
		{ text: { en: 'Ten world titles', sv: 'Tio VM-titlar' }, source: 'https://example.org/1' },
		{ text: { en: 'Olympic gold', sv: 'OS-guld' }, source: 'https://example.org/2' }
	]
});
// The fixture's score rationales are the same in both languages; give them real translations.
for (const s of Object.values(good.scores)) s.rationale = { en: 'Because.', sv: 'Därför.' };

describe('lintAthlete', () => {
	it('accepts a file that follows the rubric', () => {
		expect(lintAthlete(good)).toEqual([]);
	});

	it('flags summaries that are too short, too long or mention rank positions', () => {
		const short = { ...good, summary: { en: 'Very good.', sv: good.summary.sv } };
		expect(lintAthlete(short)).toEqual([expect.stringContaining('summary.en has 2 words')]);
		const ranked = {
			...good,
			summary: { en: `${good.summary.en} Rises to #3.`, sv: good.summary.sv }
		};
		expect(lintAthlete(ranked)).toEqual([expect.stringContaining('rank position')]);
	});

	it('accepts missing Swedish (the translate step adds it) but flags long rationales', () => {
		const english = { ...good, summary: { en: good.summary.en } };
		expect(lintAthlete(english)).toEqual([]);
		const wordy = structuredClone(good);
		wordy.scores.peak.rationale = { en: Array(40).fill('word').join(' ') };
		expect(lintAthlete(wordy)).toEqual([
			expect.stringContaining('scores.peak.rationale.en has 40 words')
		]);
	});

	it('flags untranslated text and too few achievements', () => {
		const a = { ...good, summary: { en: good.summary.en, sv: good.summary.en } };
		a.achievements = a.achievements.slice(0, 1);
		expect(lintAthlete(a)).toEqual([
			expect.stringContaining('summary: sv is identical to en'),
			expect.stringContaining('at least two')
		]);
	});
});

describe('lintAgainstWikidata', () => {
	const person: PersonSummary = {
		id: good.id,
		label: 'anna',
		description: null,
		aliases: [],
		isHuman: true,
		gender: 'm',
		born: 1980,
		died: null,
		citizenship: [],
		sports: [],
		wikipedia: { en: 'anna', sv: null },
		image: null,
		suggestedSlug: 'anna'
	};

	it('accepts a consistent file', () => {
		expect(lintAgainstWikidata(good, person)).toEqual([]);
	});

	it('requires an English Wikipedia article', () => {
		const problems = lintAgainstWikidata(good, { ...person, wikipedia: { en: null, sv: 'anna' } });
		expect(problems).toEqual([expect.stringContaining('no English Wikipedia article')]);
	});

	it('catches the wrong person, gender, impossible careers and a dead "active" athlete', () => {
		const active = { ...good, career: { start: 2000, end: null } };
		const problems = lintAgainstWikidata(active, {
			...person,
			label: 'bertil',
			gender: 'f',
			born: 1995,
			died: 2020
		});
		expect(problems).toEqual([
			expect.stringContaining('does not match Wikidata label'),
			expect.stringContaining('gender'),
			expect.stringContaining('born 1995'),
			expect.stringContaining('dying in 2020')
		]);
	});
});
