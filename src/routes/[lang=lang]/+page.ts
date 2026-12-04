import { LANGUAGES } from '$lib/i18n';
import type { EntryGenerator } from './$types';

// Prerender both language homes even if nothing links to one of them.
export const entries: EntryGenerator = () => LANGUAGES.map((lang) => ({ lang }));
