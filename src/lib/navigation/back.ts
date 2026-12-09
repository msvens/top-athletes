/**
 * Where an athlete page's back link goes: the page the visitor came from, named after it
 * ("← Athletics", "← United States", "← 1990s"), or the ranking when they arrived from outside
 * the site. `history` says the visitor came from inside the site, so the link can go back in
 * history and land at the same scroll position (and the ranking's filters, see its snapshot).
 */
export interface BackTarget {
	href: string;
	label: string;
	history: boolean;
}

/** Names for the pages an athlete can be reached from; null when a slug isn't known. */
export interface BackNames {
	ranking: string;
	home: string;
	sports: string;
	countries: string;
	decades: string;
	sport: (id: string) => string | null;
	country: (slug: string) => string | null;
	decade: (slug: string) => string | null;
	athlete: (slug: string) => string | null;
}

export function backTarget(from: URL | null, names: BackNames): BackTarget {
	const fallback = { href: '/ranking', label: names.ranking, history: false };
	if (!from) return fallback;
	const href = from.pathname + from.search;
	const [section, slug] = from.pathname.split('/').filter(Boolean);
	const label = !section
		? names.home
		: !slug
			? {
					ranking: names.ranking,
					sports: names.sports,
					countries: names.countries,
					decades: names.decades
				}[section]
			: section === 'sports'
				? names.sport(slug)
				: section === 'countries'
					? names.country(slug)
					: section === 'decades'
						? names.decade(slug)
						: section === 'ranking'
							? names.athlete(slug)
							: null;
	return label ? { href, label, history: true } : fallback;
}
