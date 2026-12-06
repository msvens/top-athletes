import { error } from '@sveltejs/kit';
import { LANGUAGES } from '$lib/i18n';
import { athletes, countries, sports } from '$lib/server/data';
import { ranked, sportRow } from '$lib/server/ranking';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	LANGUAGES.flatMap((lang) => athletes.map((a) => ({ lang, slug: a.slug })));

// Build time only.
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
		sport: { id: sport.id, name: sport.name, scores: sportRow(sport.id, athlete.gender)!.scores },
		countries: Object.fromEntries(athlete.countries.map((c) => [c, countries[c]]))
	};
};
