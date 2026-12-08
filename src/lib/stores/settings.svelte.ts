/**
 * The model settings (weights and adjustments), kept in localStorage while they differ from the
 * defaults, so a customised ranking survives a reload and applies on every page. Filters are not
 * here: they belong to the page that shows them, as in msvens/chess.
 *
 * State and actions only; the root layout calls `initSettings()` once and `persistSettings()`
 * whenever the settings change.
 */
import { asSwitch } from '$lib/model/levers';
import { DEFAULT_SETTINGS, type Settings } from '$lib/model/settings';
import { safeGetItem, safeRemoveItem, safeSetItem } from '$lib/storage';

const KEY = 'settings';

const defaults = (): Settings => structuredClone(DEFAULT_SETTINGS);

/** Weights are 0–100, the adjustments 0–1; anything else falls back to the default. */
export function parseSettings(raw: string | null): Settings {
	const out = defaults();
	if (!raw) return out;
	let value: unknown;
	try {
		value = JSON.parse(raw);
	} catch {
		return out;
	}
	if (!value || typeof value !== 'object') return out;
	const v = value as Partial<Record<keyof Settings, unknown>>;
	const inRange = (x: unknown, max: number): x is number =>
		typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= max;
	if (v.weights && typeof v.weights === 'object') {
		const w = v.weights as Record<string, unknown>;
		for (const dim of Object.keys(out.weights) as (keyof Settings['weights'])[]) {
			if (inRange(w[dim], 100)) out.weights[dim] = w[dim];
		}
	}
	if (inRange(v.peakBalance, 1)) out.peakBalance = v.peakBalance;
	// Switches now; an older stored partial value snaps to on or off.
	for (const key of ['eraCorrection', 'fieldDepth'] as const) {
		if (inRange(v[key], 1)) out[key] = asSwitch(v[key]);
	}
	return out;
}

export function isDefaultSettings(s: Settings): boolean {
	return JSON.stringify(s) === JSON.stringify(DEFAULT_SETTINGS);
}

let current = $state<Settings>(defaults());

export const settings = {
	get current(): Settings {
		return current;
	},
	set current(next: Settings) {
		current = next;
	},
	get isDefault(): boolean {
		return isDefaultSettings(current);
	},
	reset() {
		current = defaults();
	}
};

/** Adopt the stored settings. Call before any page renders. */
export function initSettings(): void {
	current = parseSettings(safeGetItem(KEY));
}

/** Store the settings, or clear the key when they are back at the defaults. */
export function persistSettings(): void {
	if (isDefaultSettings(current)) safeRemoveItem(KEY);
	else safeSetItem(KEY, JSON.stringify(current));
}
