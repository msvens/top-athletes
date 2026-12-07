export type Language = 'en' | 'sv';

export const LANGUAGES: readonly Language[] = ['en', 'sv'];

export const DEFAULT_LANGUAGE: Language = 'en';

export function isLanguage(value: unknown): value is Language {
	return value === 'en' || value === 'sv';
}

/** BCP 47 locale for Intl APIs, always region-qualified (`sv-SE`, not `sv`). */
export function localeOf(lang: Language): string {
	return lang === 'sv' ? 'sv-SE' : 'en-US';
}

/**
 * A visitor's language: an explicit earlier choice wins, then the first browser language we
 * support, then the default.
 */
export function preferredLanguage(
	stored: string | null,
	browserLanguages: readonly string[]
): Language {
	if (isLanguage(stored)) return stored;
	for (const tag of browserLanguages) {
		const base = tag.toLowerCase().split('-')[0];
		if (isLanguage(base)) return base;
	}
	return DEFAULT_LANGUAGE;
}
