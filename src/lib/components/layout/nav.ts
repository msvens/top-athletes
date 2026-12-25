/**
 * The navbar's contents, as data for mellow-ui's `Navbar` (as in msvens/chess): a plain module, so
 * the structure is tested without rendering. Functions rather than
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
import type { IconSource } from 'svelte-hero-icons';
import type { NavLink } from '@msvens/mellow-ui';
import type { Language } from '$lib/i18n';
import type { Theme } from '$lib/stores/theme.svelte';
import { LIST_SIZE } from '$lib/model/listSize';
import { format, getTranslation } from '$lib/translations';

export interface NavBrand {
	href: string;
	/** Rendered as stacked lines, e.g. ['top', 'athletes']. */
	lines: string[];
}

/**
 * A round icon button in the top bar (theme, language, account). Shows `icon`, or the flag of
 * `flag` (an IOC code); `label` is its tooltip and name.
 */
export interface NavIconAction {
	id: string;
	icon?: IconSource;
	flag?: string;
	label: string;
	onClick: () => void;
}

/** The site's name, the same in both languages. */
export const brand: NavBrand = { href: '/', lines: ['top', 'athletes'] };

export function centerItems(language: Language): NavLink[] {
	const t = getTranslation(language).navbar;
	return [
		{
			href: '/ranking',
			icon: ListBullet,
			label: format(t.ranking, { n: LIST_SIZE })
		},
		{ href: '/sports', icon: Trophy, label: t.sports },
		{
			href: '/countries',
			icon: GlobeEuropeAfrica,
			label: t.countries
		},
		{ href: '/decades', icon: Calendar, label: t.decades }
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
