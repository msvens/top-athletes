import { describe, expect, it } from 'vitest';
import { preferredLanguage } from './i18n';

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
