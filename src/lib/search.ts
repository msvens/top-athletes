/**
 * Type-to-find on the list pages. Ignores case and accents, so "sjostrom" finds Sjöström and
 * "zelezny" finds Železný; every word of the query must appear in one of the texts.
 */
export function normalize(text: string): string {
	return text
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase();
}

/** Whether `query` matches any of `texts`. A blank query matches everything. */
export function matchesQuery(query: string, ...texts: (string | undefined)[]): boolean {
	const words = normalize(query).split(/\s+/).filter(Boolean);
	if (words.length === 0) return true;
	const haystack = texts.filter(Boolean).map((t) => normalize(t!));
	return words.every((w) => haystack.some((h) => h.includes(w)));
}
