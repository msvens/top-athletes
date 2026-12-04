import { LANGUAGES } from '$lib/i18n';
import { athletes } from '$lib/server/data';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => LANGUAGES.map((lang) => ({ lang }));

// Attribution for every photo on the site, as the Commons licences require.
export const load: PageServerLoad = () => ({
	credits: athletes
		.filter((a) => a.image)
		.map((a) => ({ slug: a.slug, name: a.name, image: a.image! }))
		.sort((a, b) => a.name.localeCompare(b.name))
});
