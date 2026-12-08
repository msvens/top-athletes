/**
 * Settings ⇄ a shareable query string, for the "Share settings" button. Only values that differ
 * from the defaults are written, as whole numbers: weights 0–100 as they are, the 0–1
 * adjustments as percentages. Filters are never shared; they are page state.
 *
 * Decoding validates like the settings store: anything missing or out of range keeps its default.
 */
import type { Dimension } from '$lib/model/score';
import { asSwitch } from '$lib/model/levers';
import { DEFAULT_SETTINGS, type Settings } from '$lib/model/settings';

const WEIGHTS: Record<Dimension, string> = { D: 'd', P: 'p', B: 'b', E: 'e', C: 'c' };
const FRACTIONS = { peakBalance: 'pk', eraCorrection: 'era', fieldDepth: 'fd' } as const;

export function encodeSettings(s: Settings): URLSearchParams {
	const params = new URLSearchParams();
	for (const [dim, key] of Object.entries(WEIGHTS) as [Dimension, string][]) {
		const v = Math.round(s.weights[dim]);
		if (v !== DEFAULT_SETTINGS.weights[dim]) params.set(key, String(v));
	}
	for (const [field, key] of Object.entries(FRACTIONS) as [keyof typeof FRACTIONS, string][]) {
		const pct = Math.round(s[field] * 100);
		if (pct !== Math.round(DEFAULT_SETTINGS[field] * 100)) params.set(key, String(pct));
	}
	return params;
}

function readPercent(params: URLSearchParams, key: string): number | undefined {
	const raw = params.get(key);
	if (raw === null || !/^\d{1,3}$/.test(raw)) return undefined;
	const n = Number(raw);
	return n <= 100 ? n : undefined;
}

/** The settings a shared link carries, or null when it carries none. */
export function decodeSettings(params: URLSearchParams): Settings | null {
	const s: Settings = structuredClone(DEFAULT_SETTINGS);
	let found = false;
	for (const [dim, key] of Object.entries(WEIGHTS) as [Dimension, string][]) {
		const v = readPercent(params, key);
		if (v !== undefined) {
			s.weights[dim] = v;
			found = true;
		}
	}
	for (const [field, key] of Object.entries(FRACTIONS) as [keyof typeof FRACTIONS, string][]) {
		const v = readPercent(params, key);
		if (v !== undefined) {
			// Era correction and field depth are switches; older links may carry a percentage.
			s[field] = field === 'peakBalance' ? v / 100 : asSwitch(v / 100);
			found = true;
		}
	}
	return found ? s : null;
}
