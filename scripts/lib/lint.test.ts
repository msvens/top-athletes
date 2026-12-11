import { describe, expect, it } from 'vitest';
import { athlete, sport, sportValues } from '../../src/lib/model/fixtures';
import {
	lintAgainstWikidata,
	lintAthlete,
	lintLongevityBalance,
	lintPeakScarcity,
	peakCaps,
	untranslated,
	untranslatedSport
} from './lint';
import type { PersonSummary } from './wikidataParse';

const good = athlete('anna', {
	summary: {
		en: 'Won ten world titles in a row and was unbeaten for six seasons, a run no rival came close to.',
		sv: 'Vann tio raka VM-titlar och var obesegrad i sex säsonger, en svit ingen rival kom i närheten av.'
	},
	achievements: [
		{ text: { en: 'Ten world titles', sv: 'Tio VM-titlar' }, source: 'https://example.org/1' },
		{ text: { en: 'Olympic gold', sv: 'OS-guld' }, source: 'https://example.org/2' },
		{ text: { en: 'World record', sv: 'Världsrekord' }, source: 'https://example.org/3' },
		{
			text: { en: 'Unbeaten for six years', sv: 'Obesegrad i sex år' },
			source: 'https://example.org/4'
		}
	]
});
// The fixture's score rationales are the same in both languages; give them real translations.
for (const s of Object.values(good.scores)) s.rationale = { en: 'Because.', sv: 'Därför.' };

describe('lintAthlete', () => {
	it('accepts a file that follows the rubric', () => {
		expect(lintAthlete(good)).toEqual([]);
	});

	it('flags summaries that explain the rank through the sport, and money in field depth', () => {
		const money = {
			...good,
			summary: {
				en: 'Eight Olympic golds in a sport that pays its stars little and is played everywhere.'
			}
		};
		expect(lintAthlete(money)).toEqual([expect.stringContaining('summary.en mentions "pays"')]);
		const reach = {
			...good,
			summary: {
				en: 'Eight Olympic golds, but the player pool of his sport is small and few compete.'
			}
		};
		expect(lintAthlete(reach)).toEqual([expect.stringContaining('mentions "player pool"')]);
		const depth = structuredClone(good);
		depth.scores.fieldDepth.rationale = {
			en: 'A thin field with modest money.',
			sv: 'Ett tunt fält.'
		};
		expect(lintAthlete(depth)).toEqual([
			expect.stringContaining('fieldDepth.rationale.en mentions "money"')
		]);
	});

	it('flags careers over 25 years unless a note explains them', () => {
		const long = { ...good, career: { start: 1953, end: 2009 } };
		expect(lintAthlete(long)).toEqual([expect.stringContaining('career spans 56 years')]);
		const explained = {
			...long,
			career: {
				...long.career,
				note: { en: 'Won majors across five decades.', sv: 'Vann majors under fem decennier.' }
			}
		};
		expect(lintAthlete(explained)).toEqual([]);
		const active = { ...good, career: { start: 2000, end: null } };
		expect(lintAthlete(active, 2026)).toEqual([expect.stringContaining('career spans 26 years')]);
		expect(lintAthlete(active, 2025)).toEqual([]);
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
		a.achievements = a.achievements.slice(0, 3);
		expect(lintAthlete(a)).toEqual([
			expect.stringContaining('summary: sv is identical to en'),
			expect.stringContaining('at least four')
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

	it('flags a career ending after 45 unless a note explains it', () => {
		const late = { ...good, career: { start: 2000, end: 2027 } };
		expect(lintAgainstWikidata(late, { ...person, born: 1980 })).toEqual([
			expect.stringContaining('at age 47')
		]);
		const noted = { ...late, career: { ...late.career, note: { en: 'Still winning.' } } };
		expect(lintAgainstWikidata(noted, { ...person, born: 1980 })).toEqual([]);
	});

	it('flags a career that ends after the athlete died', () => {
		const dead = { ...good, career: { start: 1990, end: 2010 } };
		expect(lintAgainstWikidata(dead, { ...person, born: 1970, died: 2005 })).toEqual([
			expect.stringContaining('after Wikidata has them dying in 2005')
		]);
	});

	it('catches the wrong person, gender, impossible careers and a dead "active" athlete', () => {
		const active = { ...good, career: { start: 2000, end: null } };
		const problems = lintAgainstWikidata(active, {
			...person,
			label: 'bertil',
			gender: 'f',
			born: 1995,
			died: 2020,
			wikipedia: { en: 'Bertil', sv: null }
		});
		expect(problems).toEqual([
			expect.stringContaining('does not match Wikidata label'),
			expect.stringContaining('gender'),
			expect.stringContaining('at age 5'),
			expect.stringContaining('dying in 2020'),
			expect.stringContaining('should be "Bertil"')
		]);
	});
});

describe('career story', () => {
	const story = (en: string, sv?: string) => ({ ...good, story: { en, ...(sv && { sv }) } });
	const text = (n: number, word = 'won') => Array.from({ length: n }, () => word).join(' ');

	it('accepts a story of 110–220 words, and a file without one (for now)', () => {
		expect(lintAthlete(story(text(150), text(170)))).toEqual([]);
		expect(lintAthlete(good)).toEqual([]);
	});

	it('flags a story that is too short or too long, in either language', () => {
		expect(lintAthlete(story(text(60)))).toEqual([
			expect.stringContaining('story.en has 60 words')
		]);
		expect(lintAthlete(story(text(150), text(300)))).toEqual([
			expect.stringContaining('story.sv has 300 words')
		]);
	});

	it('keeps the story lever-neutral: no sport size or money, no rank positions', () => {
		const reach = `${text(140)} in a sport with a huge global player pool`;
		expect(lintAthlete(story(reach))[0]).toMatch(/story\.en mentions/);
		expect(lintAthlete(story(`${text(140)} now ranked #3`))[0]).toMatch(/rank position/);
	});

	it('asks for the Swedish story like any other text', () => {
		expect(untranslated(story(text(150)))).toEqual(['story']);
	});
});

describe('lintPeakScarcity', () => {
	const many = (peaks: number[], sport = 'football') =>
		peaks.map((peak, i) => athlete(`a${i}`, { sport, peak }));

	it('allows two at 97+ and flags a third', () => {
		expect(lintPeakScarcity(many([99, 97, 80, 80, 80]))).toEqual([]);
		const problems = lintPeakScarcity(many([99, 98, 97, 80, 80]));
		expect(problems).toHaveLength(1);
		expect(problems[0]).toMatch(/3 athletes have peak ≥ 97, at most 2/);
	});

	it('scales the 94+ and 90+ caps with the number of athletes', () => {
		expect(peakCaps(10).map((c) => c.max)).toEqual([2, 3, 5]);
		expect(peakCaps(40).map((c) => c.max)).toEqual([2, 6, 12]);
		// Multi-event sports (athletics, swimming…) allow the best in each event to rank high.
		expect(peakCaps(34, true).map((c) => c.max)).toEqual([2, 12, 21]);
	});

	it('uses the wider caps for multi-event sports', () => {
		const event = many([96, 95, 95, 94, 80, 80, 80, 80, 80, 80], 'athletics');
		expect(lintPeakScarcity(event)).toHaveLength(1);
		expect(lintPeakScarcity(event, new Set(['athletics']))).toEqual([]);
	});

	it('judges each sport and gender separately', () => {
		const a = many([97, 97], 'football');
		const b = many([97, 97], 'tennis');
		expect(lintPeakScarcity([...a, ...b])).toEqual([]);
	});
});

describe('untranslatedSport', () => {
	it('lists the value notes without Swedish', () => {
		const s = sport('golf', sportValues(1e6, 50, 1e5));
		s.values.m!.nations.basis = { en: 'Entries at the worlds.', sv: 'Anmälda till VM.' };
		delete s.values.f;
		expect(untranslatedSport(s)).toEqual(['m.practitioners.basis', 'm.earnings.basis']);
	});
});

describe('lintLongevityBalance', () => {
	const group = (values: number[], sport = 'cricket') =>
		values.map((longevity, i) => {
			const a = athlete(`l${i}`, { sport });
			return {
				...a,
				scores: { ...a.scores, longevity: { ...a.scores.longevity, value: longevity } }
			};
		});

	it('flags a sport whose average longevity is outside 80–88, either way', () => {
		expect(lintLongevityBalance(group([95, 93, 92, 94, 90, 96]))[0]).toMatch(
			/cricket \(m\): average longevity 93\.3 over 6 athletes.*long careers are normal/
		);
		expect(lintLongevityBalance(group([75, 70, 80, 78, 76, 72], 'swimming'))).toHaveLength(1);
		expect(lintLongevityBalance(group([90, 80, 85, 84, 88, 82]))).toEqual([]);
	});

	it('leaves groups of fewer than six athletes alone', () => {
		expect(lintLongevityBalance(group([99, 99, 99, 99, 99]))).toEqual([]);
	});
});
