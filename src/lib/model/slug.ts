/**
 * Athlete slug (= file name) from a name, per data/rubric.md "Identity and file names":
 * lowercase kebab-case ASCII, transliterating letters that Unicode normalisation would drop.
 */

// Letters with no NFKD decomposition: stripping diacritics alone would delete them.
const TRANSLITERATE: Record<string, string> = {
	æ: 'ae',
	ø: 'o',
	å: 'a',
	ß: 'ss',
	ð: 'd',
	þ: 'th',
	ł: 'l',
	đ: 'd',
	œ: 'oe',
	ı: 'i',
	ħ: 'h'
};

export function slugify(name: string): string {
	return name
		.toLowerCase()
		.replace(/[æøåßðþłđœıħ]/g, (c) => TRANSLITERATE[c])
		.normalize('NFKD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}
