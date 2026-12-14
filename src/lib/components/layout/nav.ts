/**
 * The navbar's contents, as data. Ported from msvens/chess (`layout/nav.ts`): a plain module, so
 * the structure and the active-route rule are tested without rendering. Functions rather than
 * constants because the labels are translated and the theme and language buttons flip with the
 * current state; the layout calls them inside `$derived`.
 */
import {
	Calendar,
	GlobeEuropeAfrica,
	ListBullet,
	Moon,
	Sun,
	Trophy,
	UserCircle
} from 'svelte-hero-icons';
import type { Language } from '$lib/i18n';
import type { Theme } from '$lib/stores/theme.svelte';
import { LIST_SIZE } from '$lib/model/listSize';
import { format, getTranslation } from '$lib/translations';
import type { NavBrand, NavIconAction, NavLinkItem } from './navTypes';

/** The site's name, the same in both languages. */
export const brand: NavBrand = { href: '/', lines: ['top', 'athletes'] };

/**
 * Is `href` the section the current path is in? An exact hit or a path below it; the `+ '/'`
 * stops `/sports` from also matching `/sportsomething`.
 */
export function isActiveRoute(pathname: string, href: string): boolean {
	return pathname === href || pathname.startsWith(href + '/');
}

export function centerItems(language: Language): NavLinkItem[] {
	const t = getTranslation(language).navbar;
	return [
		{
			kind: 'link',
			id: 'ranking',
			href: '/ranking',
			icon: ListBullet,
			label: format(t.ranking, { n: LIST_SIZE })
		},
		{ kind: 'link', id: 'sports', href: '/sports', icon: Trophy, label: t.sports },
		{
			kind: 'link',
			id: 'countries',
			href: '/countries',
			icon: GlobeEuropeAfrica,
			label: t.countries
		},
		{ kind: 'link', id: 'decades', href: '/decades', icon: Calendar, label: t.decades }
	];
}

/**
 * The theme and language buttons. Each shows what you would switch TO: the sun in dark mode, the
 * Swedish flag on the English site. An SVG flag rather than chess's emoji, which Windows renders
 * as two letters.
 */
export function iconActions(
	language: Language,
	theme: Theme,
	onToggleTheme: () => void,
	onToggleLanguage: () => void
): NavIconAction[] {
	const t = getTranslation(language).navbar;
	return [
		{
			id: 'theme',
			icon: theme === 'dark' ? Sun : Moon,
			label: theme === 'dark' ? t.lightMode : t.darkMode,
			onClick: onToggleTheme
		},
		{
			id: 'language',
			flag: language === 'en' ? 'SWE' : 'GBR',
			label: language === 'en' ? t.swedish : t.english,
			onClick: onToggleLanguage
		}
	];
}

/**
 * The account button, after theme and language: "Sign in" when signed out, the account page when
 * signed in. One icon either way, so the phone row keeps its width.
 */
export function accountAction(
	language: Language,
	signedIn: boolean,
	onClick: () => void
): NavIconAction {
	const t = getTranslation(language).navbar;
	return { id: 'account', icon: UserCircle, label: signedIn ? t.account : t.signIn, onClick };
}
