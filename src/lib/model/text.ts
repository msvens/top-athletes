import type { Language } from '$lib/i18n';

/**
 * The text in `lang`, falling back to English when the Swedish translation is still missing.
 * Kept out of schema.ts so components don't pull zod into the browser bundle.
 */
export function localize(text: { en: string; sv?: string }, lang: Language): string {
	return text[lang] ?? text.en;
}
