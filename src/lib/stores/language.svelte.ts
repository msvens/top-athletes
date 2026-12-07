/**
 * UI language: a saved preference, never part of the URL, so a shared link opens in the
 * receiver's language. A module singleton like the theme (one global truth); state and actions
 * only, no `$effect`. The root layout applies it to `<html lang>`.
 *
 * Modelled on msvens/chess, with one addition: without a saved choice it follows the browser's
 * languages, so a first-time Swedish visitor gets Swedish.
 */
import { DEFAULT_LANGUAGE, preferredLanguage, type Language } from '$lib/i18n';
import { safeGetItem, safeSetItem } from '$lib/storage';

const KEY = 'language';

let current = $state<Language>(DEFAULT_LANGUAGE);

export const language = {
	get current(): Language {
		return current;
	},
	set(next: Language) {
		current = next;
		safeSetItem(KEY, next);
	},
	toggle() {
		language.set(current === 'sv' ? 'en' : 'sv');
	}
};

/**
 * Adopt the saved choice, else the first supported browser language, else English. Call before
 * any page renders (in the root layout's script), so pages translate on their first render.
 */
export function initLanguage(browserLanguages: readonly string[] = navigator.languages): void {
	current = preferredLanguage(safeGetItem(KEY), browserLanguages);
}
