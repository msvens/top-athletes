/** Minimal valid data for model tests. Override only what a test is about. */
import type { Athlete, Sport, SportValues } from './schema';

const value = (v: number) => ({
	value: v,
	basis: { en: 'test' },
	sources: [],
	confidence: 'estimate' as const
});

export function sportValues(practitioners: number, nations: number, earnings: number): SportValues {
	return {
		practitioners: value(practitioners),
		nations: value(nations),
		earnings: value(earnings)
	};
}

export function sport(id: string, values: SportValues, overrides: Partial<Sport> = {}): Sport {
	return {
		id,
		name: { en: id, sv: id },
		category: 'other',
		regional: false,
		values: { m: values, f: values },
		...overrides
	};
}

const score = (v: number) => ({ value: v, rationale: { en: 'test', sv: 'test' } });

export function athlete(
	slug: string,
	overrides: Partial<Athlete> & {
		peak?: number;
		longevity?: number;
		depth?: number;
		impact?: number;
	} = {}
): Athlete {
	const { peak = 90, longevity = 90, depth = 100, impact = 50, ...rest } = overrides;
	return {
		id: `Q${slug.length}${slug.charCodeAt(0)}`,
		slug,
		name: slug,
		summary: { en: `${slug} won`, sv: `${slug} vann` },
		sport: 'test',
		gender: 'm',
		countries: ['SWE'],
		career: { start: 2000, end: 2020 },
		scores: {
			peak: score(peak),
			longevity: score(longevity),
			fieldDepth: score(depth),
			culturalImpact: score(impact)
		},
		achievements: [{ text: { en: 'won', sv: 'vann' }, source: 'https://example.org' }],
		wikipedia: { en: slug },
		researched: '2026-12-04',
		...rest
	};
}

/** An athlete as the ranking page ships it (no photo unless given). */
export function rankingAthlete(
	slug: string,
	overrides: Parameters<typeof athlete>[1] & { photo?: boolean } = {}
) {
	const { photo = false, ...rest } = overrides;
	return { ...athlete(slug, rest), photo };
}
