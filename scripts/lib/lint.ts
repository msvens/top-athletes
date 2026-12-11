/**
 * Content checks for one athlete file beyond what the schema can express. These encode the
 * rubric's mechanical rules, so an unattended research run gets the same feedback a reviewer
 * would give. Pure: network-backed checks live in scripts/check.ts.
 */
import type { Athlete, Sport } from '../../src/lib/model/schema';
import type { PersonSummary } from './wikidataParse';
import { nameMatches } from './wikidataParse';

export const SUMMARY_WORDS = { min: 10, max: 45 };
/** One short sentence per score (rubric). */
export const RATIONALE_MAX_WORDS = 30;
/** Careers at the elite level longer than this are almost always mis-dated (rubric "Career"). */
/**
 * Words that explain a rank through the sport rather than the athlete (rubric "Summary": texts
 * are lever-neutral). Money words also have no place in a field-depth rationale.
 */
const MONEY_WORDS = /\b(money|prize|paid|pays?|earn\w*|salar\w*|lucrative|commercial\w*|purse)\b/i;
const REACH_WORDS = /\b(player pool|pool|reach|nations|niche|regional|global\w*|TV|television)\b/i;

export function sportFactorWord(
	text: string,
	field: 'summary' | 'story' | 'fieldDepth'
): string | null {
	const m = MONEY_WORDS.exec(text) ?? (field === 'fieldDepth' ? null : REACH_WORDS.exec(text));
	return m ? m[0] : null;
}

/** The career story's length in words (rubric "Career story"); Swedish runs a little longer. */
export const STORY_WORDS = { min: 110, max: 220 };

export const CAREER_MAX_YEARS = 25;
/** Youngest plausible start and oldest plausible end of an elite career, by birth year. */
export const CAREER_AGE = { minStart: 12, maxEnd: 45 };

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

type Text = { en: string; sv?: string };

/** Every researched text in a file, with where it lives. */
export function athleteTexts(a: Athlete): [string, Text][] {
	return [
		['summary', a.summary],
		...(a.story ? [['story', a.story] as [string, Text]] : []),
		...(a.discipline ? [['discipline', a.discipline] as [string, Text]] : []),
		...(a.career.note ? [['career.note', a.career.note] as [string, Text]] : []),
		...Object.entries(a.scores).map(
			([k, s]) => [`scores.${k}.rationale`, s.rationale] as [string, Text]
		),
		...a.achievements.map((x, i) => [`achievements[${i}]`, x.text] as [string, Text])
	];
}

/** A sport's value notes still waiting for the translate step. */
export function untranslatedSport(s: Sport): string[] {
	return (['m', 'f'] as const).flatMap((g) => {
		const values = s.values[g];
		if (!values) return [];
		return (['practitioners', 'nations', 'earnings'] as const)
			.filter((k) => !values[k].basis.sv)
			.map((k) => `${g}.${k}.basis`);
	});
}

/** Texts still waiting for the translate step. */
export function untranslated(a: Athlete): string[] {
	return athleteTexts(a)
		.filter(([, t]) => !t.sv)
		.map(([where]) => where);
}

export function lintAthlete(a: Athlete, now = new Date().getFullYear()): string[] {
	const problems: string[] = [];
	const span = (a.career.end ?? now) - a.career.start;
	if (span > CAREER_MAX_YEARS && !a.career.note) {
		problems.push(
			`career spans ${span} years; elite careers over ${CAREER_MAX_YEARS} are almost always mis-dated (senior tours, exhibitions, comebacks below the elite level don't count). Shorten it, or add career.note saying why (rubric "Career")`
		);
	}
	for (const lang of ['en', 'sv'] as const) {
		const text = a.summary[lang];
		if (text === undefined) continue;
		const n = words(text);
		if (n < SUMMARY_WORDS.min || n > SUMMARY_WORDS.max) {
			problems.push(
				`summary.${lang} has ${n} words; keep it ${SUMMARY_WORDS.min}–${SUMMARY_WORDS.max} (rubric: ~35)`
			);
		}
		if (/#\s?\d|\brank(ed|s)?\s+(no\.?\s*)?\d/i.test(text)) {
			problems.push(
				`summary.${lang} mentions a rank position; the ranking moves (rubric "Summary")`
			);
		}
	}
	const summaryWord = sportFactorWord(a.summary.en, 'summary');
	if (summaryWord) {
		problems.push(
			`summary.en mentions "${summaryWord}": summaries are lever-neutral, about the athlete's dominance only, never the sport's pool, reach or money (rubric "Summary")`
		);
	}
	if (a.story) {
		for (const lang of ['en', 'sv'] as const) {
			const text = a.story[lang];
			if (text === undefined) continue;
			const n = words(text);
			if (n < STORY_WORDS.min || n > STORY_WORDS.max)
				problems.push(
					`story.${lang} has ${n} words; keep it ${STORY_WORDS.min}–${STORY_WORDS.max} (rubric "Career story")`
				);
			if (/#\s?\d|\brank(ed|s)?\s+(no\.?\s*)?\d/i.test(text))
				problems.push(
					`story.${lang} mentions a rank position; the ranking moves (rubric "Career story")`
				);
		}
		const storyWord = sportFactorWord(a.story.en, 'story');
		if (storyWord)
			problems.push(
				`story.en mentions "${storyWord}": the story is lever-neutral, never the sport's pool, reach or money (rubric "Career story")`
			);
	}
	const depthWord = sportFactorWord(a.scores.fieldDepth.rationale.en, 'fieldDepth');
	if (depthWord) {
		problems.push(
			`scores.fieldDepth.rationale.en mentions "${depthWord}": field depth is about the competition, never money (rubric "Field depth")`
		);
	}
	for (const [k, s] of Object.entries(a.scores)) {
		const n = words(s.rationale.en);
		if (n > RATIONALE_MAX_WORDS) {
			problems.push(
				`scores.${k}.rationale.en has ${n} words; one short sentence (≤${RATIONALE_MAX_WORDS})`
			);
		}
	}
	for (const [where, t] of athleteTexts(a)) {
		// Short labels such as "Sprint" are often the same in Swedish.
		if (t.sv !== undefined && t.en.trim() === t.sv.trim() && words(t.en) > 3) {
			problems.push(`${where}: sv is identical to en (not translated)`);
		}
	}
	// The page's "career highlights": enough to show the career, few enough that each is checked.
	if (a.achievements.length < 4)
		problems.push('achievements: list at least four (four to six), each with a source');
	return problems;
}

/** Cross-check a file against its Wikidata entity (from `lookupPeople`). */
export function lintAgainstWikidata(a: Athlete, p: PersonSummary): string[] {
	const problems: string[] = [];
	if (!p.isHuman) problems.push(`${a.id} is not a human on Wikidata`);
	if (!nameMatches(a.name, p)) {
		problems.push(`name "${a.name}" does not match Wikidata label "${p.label}" of ${a.id}`);
	}
	if (p.gender && p.gender !== a.gender) {
		problems.push(`gender "${a.gender}" differs from Wikidata (${p.gender}) for ${a.id}`);
	}
	if (p.born && a.career.start < p.born + CAREER_AGE.minStart) {
		problems.push(
			`career starts ${a.career.start}, at age ${a.career.start - p.born} (Wikidata: born ${p.born}); elite careers start at ${CAREER_AGE.minStart} at the earliest`
		);
	}
	const end = a.career.end ?? new Date().getFullYear();
	if (p.born && end > p.born + CAREER_AGE.maxEnd && !a.career.note) {
		problems.push(
			`career ends ${end}, at age ${end - p.born} (Wikidata: born ${p.born}); elite careers past ${CAREER_AGE.maxEnd} are almost always veteran or senior events. Shorten it, or add career.note saying why (rubric "Identity")`
		);
	}
	if (p.died && a.career.end === null) {
		problems.push(`career.end is null (active) but Wikidata has them dying in ${p.died}`);
	} else if (p.died && a.career.end !== null && a.career.end > p.died) {
		problems.push(`career ends ${a.career.end}, after Wikidata has them dying in ${p.died}`);
	}
	if (!p.wikipedia.en) {
		problems.push(
			`${a.id} has no English Wikipedia article: not a plausible all-time top-500 athlete (rubric "Scope")`
		);
	} else if (p.wikipedia.en !== a.wikipedia.en) {
		problems.push(`wikipedia.en "${a.wikipedia.en}" should be "${p.wikipedia.en}"`);
	}
	return problems;
}

/**
 * Peak scarcity per sport × gender (rubric "Scarcity"). Peak is the athlete's standing among
 * the sport's all-time greats, so the top bands must stay rare however many of the sport's
 * athletes are in the dataset. Without this, independently researched files drift upwards
 * until dominance no longer separates anyone.
 */
export function peakCaps(n: number, multiEvent = false) {
	// 97+ stays a handful across the whole sport. In multi-event sports (each event is almost a
	// sport of its own) the best ever in each event belongs at 90–95, so those bands are wider.
	return [
		{ min: 97, max: 2 },
		{ min: 94, max: Math.max(3, Math.ceil(n * (multiEvent ? 0.35 : 0.15))) },
		{ min: 90, max: Math.max(5, Math.ceil(n * (multiEvent ? 0.6 : 0.3))) }
	];
}

/**
 * Longevity balance per sport × gender (rubric "Longevity"). Longevity is judged against the
 * sport's normal elite career, so no sport should score long careers higher across the board
 * just because careers there are long (cricket, baseball) or short (swimming). Groups too small
 * for a stable average are not checked.
 */
export const LONGEVITY_BALANCE = { min: 80, max: 88, minAthletes: 6 };

export function lintLongevityBalance(athletes: Athlete[]): string[] {
	const groups = new Map<string, number[]>();
	for (const a of athletes) {
		const key = `${a.sport} (${a.gender})`;
		groups.set(key, [...(groups.get(key) ?? []), a.scores.longevity.value]);
	}
	const { min, max, minAthletes } = LONGEVITY_BALANCE;
	const problems: string[] = [];
	for (const [key, values] of groups) {
		if (values.length < minAthletes) continue;
		const mean = values.reduce((s, v) => s + v, 0) / values.length;
		if (mean < min || mean > max)
			problems.push(
				`${key}: average longevity ${mean.toFixed(1)} over ${values.length} athletes; must be ${min}–${max}. ` +
					`Score longevity against this sport's normal elite career (rubric "Longevity"): ` +
					(mean > max ? 'long careers are normal here.' : 'careers here are normally short.')
			);
	}
	return problems;
}

/** `multiEvent`: the ids of sports flagged `multiEvent` in data/sports.json. */
export function lintPeakScarcity(
	athletes: Athlete[],
	multiEvent: Set<string> = new Set()
): string[] {
	const groups = new Map<string, Athlete[]>();
	for (const a of athletes) {
		const key = `${a.sport} (${a.gender})`;
		groups.set(key, [...(groups.get(key) ?? []), a]);
	}
	const problems: string[] = [];
	for (const [key, group] of groups) {
		for (const cap of peakCaps(group.length, multiEvent.has(group[0].sport))) {
			const over = group.filter((a) => a.scores.peak.value >= cap.min);
			if (over.length > cap.max)
				problems.push(
					`${key}: ${over.length} athletes have peak ≥ ${cap.min}, at most ${cap.max} allowed for ${group.length} athletes (${over
						.sort((a, b) => b.scores.peak.value - a.scores.peak.value)
						.map((a) => `${a.slug} ${a.scores.peak.value}`)
						.join(', ')})`
				);
		}
	}
	return problems;
}
