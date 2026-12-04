import { LANGUAGES } from '$lib/i18n';
import { buildContext } from '$lib/model/score';
import type { RankingAthlete, SportInfo } from '$lib/ranking/types';
import { athletes, countries, sports } from '$lib/server/data';
import type { EntryGenerator, PageServerLoad } from './$types';

// Prerender both language homes even if nothing links to one of them.
export const entries: EntryGenerator = () => LANGUAGES.map((lang) => ({ lang }));

// Runs at build time only (the page is prerendered); the result is serialised into the page.
export const load: PageServerLoad = () => {
	const slim: RankingAthlete[] = athletes.map((a) => ({
		slug: a.slug,
		name: a.name,
		summary: a.summary,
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
	}));
	const sportInfo: Record<string, SportInfo> = Object.fromEntries(
		sports.map((s) => [
			s.id,
			{ id: s.id, name: s.name, category: s.category, regional: s.regional }
		])
	);
	return {
		athletes: slim,
		sports: sportInfo,
		countries,
		// The build year, so the prerendered HTML and the hydrated page agree.
		ctx: buildContext(sports, new Date().getFullYear())
	};
};
