/**
 * The shapes the site fetches at runtime from `static/data/`, built from the validated dataset by
 * `scripts/export-data.ts`. Pure, so the shapes are tested; zod never reaches the browser.
 */
import type { Athlete, Countries, Sport } from '$lib/model/schema';
import type { RankingAthlete, SportInfo } from '$lib/ranking/types';

/** Everything the ranking page needs, fetched once: `/data/ranking.json`. */
export interface RankingData {
	athletes: RankingAthlete[];
	sports: Record<string, SportInfo>;
	countries: Countries;
}

/** One photo's attribution: `/data/credits.json`. */
export interface Credit {
	slug: string;
	name: string;
	image: NonNullable<Athlete['image']>;
}

export function toRankingAthlete(a: Athlete): RankingAthlete {
	return {
		slug: a.slug,
		name: a.name,
		photo: !!a.image,
		sport: a.sport,
		gender: a.gender,
		countries: a.countries,
		career: a.career,
		scores: {
			peak: { value: a.scores.peak.value },
			longevity: { value: a.scores.longevity.value },
			fieldDepth: { value: a.scores.fieldDepth.value },
			culturalImpact: { value: a.scores.culturalImpact.value }
		}
	};
}

export function rankingData(
	athletes: Athlete[],
	sports: Sport[],
	countries: Countries
): RankingData {
	return {
		athletes: athletes.map(toRankingAthlete),
		sports: Object.fromEntries(
			sports.map((s) => [
				s.id,
				{ id: s.id, name: s.name, category: s.category, regional: s.regional }
			])
		),
		countries
	};
}

export function credits(athletes: Athlete[]): Credit[] {
	return athletes
		.filter((a) => a.image)
		.map((a) => ({ slug: a.slug, name: a.name, image: a.image! }))
		.sort((a, b) => a.name.localeCompare(b.name));
}
