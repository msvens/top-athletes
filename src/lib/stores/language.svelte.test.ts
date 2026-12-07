import { beforeEach, describe, expect, it } from 'vitest';
import { initLanguage, language } from './language.svelte';

describe('language store', () => {
	beforeEach(() => localStorage.clear());

	it('follows the browser when nothing is saved', () => {
		initLanguage(['sv-SE', 'en']);
		expect(language.current).toBe('sv');
		initLanguage(['de-DE']);
		expect(language.current).toBe('en');
	});

	it('prefers a saved choice over the browser, and saves a toggle', () => {
		initLanguage(['sv-SE']);
		language.toggle();
		expect(language.current).toBe('en');
		expect(localStorage.getItem('language')).toBe('en');
		initLanguage(['sv-SE']);
		expect(language.current).toBe('en');
	});
});
