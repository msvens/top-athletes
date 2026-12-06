import { LANGUAGES } from '$lib/i18n';
import { athletes, sports } from '$lib/server/data';
import { sportRow } from '$lib/server/ranking';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => LANGUAGES.map((lang) => ({ lang }));

// One row per sport × gender (the model's unit), biggest multiplier first.
export const load: PageServerLoad = () => {
	const rows = sports
		.flatMap((s) =>
			(['m', 'f'] as const).flatMap((gender) => {
				const values = s.values[gender];
				const row = sportRow(s.id, gender);
				if (!values || !row) return [];
				return [
					{
						id: s.id,
						name: s.name,
						gender,
						...row,
						athletes: athletes.filter((a) => a.sport === s.id && a.gender === gender).length,
						estimates: Object.values(values).filter((v) => v.confidence === 'estimate').length
					}
				];
			})
		)
		.sort((a, b) => b.factor - a.factor);
	return { rows };
};
