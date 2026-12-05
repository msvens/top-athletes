import { error } from '@sveltejs/kit';
import { LANGUAGES } from '$lib/i18n';
import { buildContext, rankAthletes, sportKey } from '$lib/model/score';
import { DEFAULT_SETTINGS } from '$lib/model/settings';
import { athletes, countries, sports } from '$lib/server/data';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	LANGUAGES.flatMap((lang) => athletes.map((a) => ({ lang, slug: a.slug })));

// Build time only. The default ranking is computed once for all athlete pages.
const ctx = buildContext(sports, new Date().getFullYear());
const ranked = rankAthletes(athletes, DEFAULT_SETTINGS, ctx);

export const load: PageServerLoad = ({ params }) => {
	const index = ranked.findIndex((r) => r.athlete.slug === params.slug);
	if (index < 0) error(404, 'Not found');
	const { athlete, total } = ranked[index];
	const sport = sports.find((s) => s.id === athlete.sport)!;
	return {
		athlete,
		rank: index + 1,
		of: ranked.length,
		total,
		sport: { name: sport.name, scores: ctx.sportScores[sportKey(athlete.sport, athlete.gender)] },
		countries: Object.fromEntries(athlete.countries.map((c) => [c, countries[c]]))
	};
};
