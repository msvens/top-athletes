import { LANGUAGES } from '$lib/i18n';
import type { EntryGenerator } from './$types';

export const entries: EntryGenerator = () => LANGUAGES.map((lang) => ({ lang }));
