import { error } from '@sveltejs/kit';
import { LANGUAGES } from '$lib/i18n';
import { athletes, countries, sports } from '$lib/server/data';
import { rankOf, sportRow } from '$lib/server/ranking';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () =>
	LANGUAGES.flatMap((lang) => sports.map((s) => ({ lang, id: s.id })));

// Build time only.
export const load: PageServerLoad = ({ params }) => {
	const sport = sports.find((s) => s.id === params.id);
	if (!sport) error(404, 'Not found');
	const genders = (['m', 'f'] as const).flatMap((gender) => {
		const values = sport.values[gender];
		const row = sportRow(sport.id, gender);
		if (!values || !row) return [];
		const own = athletes
			.filter((a) => a.sport === sport.id && a.gender === gender)
			.map((a) => ({
				slug: a.slug,
				name: a.name,
				photo: !!a.image,
				country: a.countries[a.countries.length - 1],
				career: a.career,
				rank: rankOf.get(a.slug)!
			}))
			.sort((a, b) => a.rank - b.rank);
		return [{ gender, values, ...row, athletes: own }];
	});
	return {
		sport: { id: sport.id, name: sport.name, regional: sport.regional, category: sport.category },
		genders,
		countries: Object.fromEntries(
			genders.flatMap((g) => g.athletes.map((a) => [a.country, countries[a.country]]))
		)
	};
};
