import { describe, expect, it, vi } from 'vitest';
import { Moon, Sun } from 'svelte-hero-icons';
import { accountAction, brand, centerItems, iconActions, isActiveRoute } from './nav';

describe('isActiveRoute', () => {
	it('matches the section and paths below it', () => {
		expect(isActiveRoute('/ranking', '/ranking')).toBe(true);
		expect(isActiveRoute('/ranking/usain-bolt', '/ranking')).toBe(true);
	});

	// The reason for the `+ '/'`: a plain startsWith would light up /sports on /sportsomething.
	it('does not match another section sharing the prefix', () => {
		expect(isActiveRoute('/sportsomething', '/sports')).toBe(false);
		expect(isActiveRoute('/countries', '/sports')).toBe(false);
	});
});

describe('nav structure', () => {
	it('brands to the front page with the stacked name', () => {
		expect(brand.href).toBe('/');
		expect(brand.lines).toEqual(['top', 'athletes']);
	});

	it('lists the sections in order, with plural routes', () => {
		expect(centerItems('en').map((i) => i.href)).toEqual([
			'/ranking',
			'/sports',
			'/countries',
			'/decades'
		]);
	});

	it('translates labels and gives every item an icon', () => {
		expect(centerItems('sv').map((i) => i.label)).toEqual([
			'Topp 500',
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

describe('accountAction', () => {
	it('says sign in when signed out and names the account when signed in', () => {
		expect(accountAction('en', false, vi.fn()).label).toBe('Sign in');
		expect(accountAction('sv', true, vi.fn()).label).toBe('Ditt konto');
	});
});
