import { describe, expect, it } from 'vitest';
import { preferredLanguage, switchLanguagePath } from './i18n';

describe('preferredLanguage', () => {
	it('prefers an explicit stored choice over the browser', () => {
		expect(preferredLanguage('sv', ['en-US'])).toBe('sv');
	});

	it('ignores an unrecognised stored value', () => {
		expect(preferredLanguage('de', ['sv-SE'])).toBe('sv');
	});

	it('takes the first supported browser language, matching on the base tag', () => {
		expect(preferredLanguage(null, ['de-DE', 'SV-fi', 'en'])).toBe('sv');
	});

	it('falls back to English', () => {
		expect(preferredLanguage(null, ['de', 'fr'])).toBe('en');
	});
});

describe('switchLanguagePath', () => {
	it('swaps only the language segment', () => {
		expect(switchLanguagePath('/en/athletes/lionel-messi/', 'sv')).toBe(
			'/sv/athletes/lionel-messi/'
		);
	});

	it('handles a language home', () => {
		expect(switchLanguagePath('/sv/', 'en')).toBe('/en/');
	});

	it('sends a non-localized path to the language home', () => {
		expect(switchLanguagePath('/', 'sv')).toBe('/sv/');
		expect(switchLanguagePath('/credits/', 'sv')).toBe('/sv/');
	});
});
