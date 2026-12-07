/**
 * Shape of the navbar's configuration, ported from msvens/chess (`layout/navTypes.ts`) and
 * trimmed to what this site uses: a text brand, top-level links and icon buttons. The bar is
 * data-driven, so adding an item means editing `nav.ts`, not markup.
 */
import type { IconSource } from 'svelte-hero-icons';

export interface NavBrand {
	href: string;
	/** Rendered as stacked lines, e.g. ['top', 'athletes']. */
	lines: string[];
}

export interface NavLinkItem {
	kind: 'link';
	id: string;
	href: string;
	icon?: IconSource;
	label: string;
	title?: string;
}

/**
 * A round icon button in the top bar (theme, language). Shows `icon`, or the flag of `flag`
 * (an IOC code) where the content is a flag; `label` is its tooltip and name.
 */
export interface NavIconAction {
	id: string;
	icon?: IconSource;
	flag?: string;
	label: string;
	onClick: () => void;
}

export type NavDisplay = 'icon' | 'text' | 'both';
