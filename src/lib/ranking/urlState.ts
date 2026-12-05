/**
 * Slider and filter state ⇄ URL query, so a custom ranking can be shared as a link. Only
 * values that differ from the defaults are written; anything unparseable is ignored.
 *
 * All numbers are integers 0–100 in the URL. The 0–1 settings (peak balance, era correction,
 * field depth) are stored as percentages.
 */
import type { Dimension } from '$lib/model/score';
import { DEFAULT_SETTINGS, type Settings } from '$lib/model/settings';
import { DEFAULT_FILTERS, type Filters } from './types';

const WEIGHT_PARAMS: Record<Dimension, string> = { D: 'd', P: 'p', B: 'b', E: 'e', C: 'c' };
const FRACTION_PARAMS = {
	peakBalance: 'pk',
	eraCorrection: 'era',
	fieldDepth: 'fd'
} as const satisfies Record<string, string>;

function readInt(params: URLSearchParams, name: string): number | undefined {
	const raw = params.get(name);
	if (raw === null || !/^\d{1,3}$/.test(raw)) return undefined;
	const n = Number(raw);
	return n <= 100 ? n : undefined;
}

export function decodeState(params: URLSearchParams): { settings: Settings; filters: Filters } {
	const settings: Settings = { ...DEFAULT_SETTINGS, weights: { ...DEFAULT_SETTINGS.weights } };
	for (const [dim, name] of Object.entries(WEIGHT_PARAMS) as [Dimension, string][]) {
		settings.weights[dim] = readInt(params, name) ?? settings.weights[dim];
	}
	for (const [key, name] of Object.entries(FRACTION_PARAMS) as [
		keyof typeof FRACTION_PARAMS,
		string
	][]) {
		const n = readInt(params, name);
		if (n !== undefined) settings[key] = n / 100;
	}

	const g = params.get('g');
	const decade = params.get('dec');
	const country = params.get('cty');
	const sport = params.get('sp');
	const filters: Filters = {
		gender: g === 'm' || g === 'f' ? g : DEFAULT_FILTERS.gender,
		regional: params.get('reg') === '0' ? false : DEFAULT_FILTERS.regional,
		decade: decade && /^\d{3}0$/.test(decade) ? Number(decade) : DEFAULT_FILTERS.decade,
		// Format checks only: an unknown code or id simply matches nobody.
		country: country && /^[A-Z]{3}$/.test(country) ? country : DEFAULT_FILTERS.country,
		sport: sport && /^[a-z][a-z-]*$/.test(sport) ? sport : DEFAULT_FILTERS.sport
	};
	return { settings, filters };
}

export function encodeState(settings: Settings, filters: Filters): URLSearchParams {
	const params = new URLSearchParams();
	for (const [dim, name] of Object.entries(WEIGHT_PARAMS) as [Dimension, string][]) {
		const w = Math.round(settings.weights[dim]);
		if (w !== DEFAULT_SETTINGS.weights[dim]) params.set(name, String(w));
	}
	for (const [key, name] of Object.entries(FRACTION_PARAMS) as [
		keyof typeof FRACTION_PARAMS,
		string
	][]) {
		const pct = Math.round(settings[key] * 100);
		if (pct !== Math.round(DEFAULT_SETTINGS[key] * 100)) params.set(name, String(pct));
	}
	if (filters.gender !== DEFAULT_FILTERS.gender) params.set('g', filters.gender);
	if (filters.regional !== DEFAULT_FILTERS.regional) params.set('reg', '0');
	if (filters.decade !== null) params.set('dec', String(filters.decade));
	if (filters.country !== null) params.set('cty', filters.country);
	if (filters.sport !== null) params.set('sp', filters.sport);
	return params;
}
