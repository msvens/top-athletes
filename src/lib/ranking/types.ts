/**
 * What the ranking page ships to the browser: just enough to score, filter and display each
 * athlete. Rationales, achievements and sources stay out of the list page's payload.
 */
import type { CATEGORIES, Countries, Localized, Text } from '$lib/model/schema';
import type { ScoringInput } from '$lib/model/score';

export type RankingAthlete = ScoringInput & {
	slug: string;
	name: string;
	summary: Text;
	countries: string[];
	/** Has renditions in static/athletes/<slug>/ (see `pnpm data:enrich`). */
	photo: boolean;
};

export interface SportInfo {
	id: string;
	name: Localized;
	category: (typeof CATEGORIES)[number];
	regional: boolean;
}

export type GenderFilter = 'all' | 'm' | 'f';

export interface Filters {
	gender: GenderFilter;
	/** Include sports flagged `regional` (NFL, MLB, NHL, cricket...). */
	regional: boolean;
}

export const DEFAULT_FILTERS: Filters = { gender: 'all', regional: true };

export type { Countries };
