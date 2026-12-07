import { describe, expect, it, vi } from 'vitest';
import { Moon, Sun } from 'svelte-hero-icons';
import { brand, centerItems, iconActions, isActiveRoute } from './nav';

describe('isActiveRoute', () => {
	it('matches the section and paths below it', () => {
		expect(isActiveRoute('/athletes', '/athletes')).toBe(true);
		expect(isActiveRoute('/athletes/usain-bolt', '/athletes')).toBe(true);
	});

	// The reason for the `+ '/'`: a plain startsWith would light up /sports on /sportsomething.
	it('does not match another section sharing the prefix', () => {
		expect(isActiveRoute('/sportsomething', '/sports')).toBe(false);
		expect(isActiveRoute('/countries', '/sports')).toBe(false);
	});
});

describe('nav structure', () => {
	it('brands to the ranking with the stacked name', () => {
		expect(brand.href).toBe('/athletes');
		expect(brand.lines).toEqual(['top', 'athletes']);
	});

	it('lists the sections in order, with plural routes', () => {
		expect(centerItems('en').map((i) => i.href)).toEqual([
			'/athletes',
			'/sports',
			'/countries',
			'/decades'
		]);
	});

	it('translates labels and gives every item an icon', () => {
		expect(centerItems('sv').map((i) => i.label)).toEqual([
			'Idrottare',
			'Idrotter',
			'Länder',
			'Decennier'
		]);
		for (const item of centerItems('en')) expect(item.icon).toBeTruthy();
	});
});

describe('iconActions', () => {
	it('offers what the buttons would switch to', () => {
		const [themeBtn, lang] = iconActions('en', 'dark', vi.fn(), vi.fn());
		expect(themeBtn.icon).toBe(Sun);
		expect(themeBtn.label).toBe('Light mode');
		expect(lang).toMatchObject({ flag: 'SWE', label: 'Svenska' });
		const [lightTheme, svLang] = iconActions('sv', 'light', vi.fn(), vi.fn());
		expect(lightTheme.icon).toBe(Moon);
		expect(svLang).toMatchObject({ flag: 'GBR', label: 'English' });
	});

	it('calls the handlers it was given', () => {
		const onTheme = vi.fn();
		const onLanguage = vi.fn();
		const [themeBtn, lang] = iconActions('en', 'light', onTheme, onLanguage);
		themeBtn.onClick();
		lang.onClick();
		expect(onTheme).toHaveBeenCalledOnce();
		expect(onLanguage).toHaveBeenCalledOnce();
	});
});
