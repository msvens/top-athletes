/**
 * What the ranking page ships to the browser: just enough to score, filter and display each
 * athlete. Summaries, rationales, achievements and sources are on the athlete pages only.
 */
import type { CATEGORIES, Countries, Localized } from '$lib/model/schema';
import type { ScoringInput } from '$lib/model/score';

export type RankingAthlete = ScoringInput & {
	slug: string;
	name: string;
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
	/** Active at some point in this decade (e.g. 1990); null for all. */
	decade: number | null;
	/** IOC code; matches any country the athlete competed for. */
	country: string | null;
	/** Sport id. */
	sport: string | null;
}

export const DEFAULT_FILTERS: Filters = {
	gender: 'all',
	regional: true,
	decade: null,
	country: null,
	sport: null
};

export type { Countries };
