/**
 * Light/dark theme: Tailwind's class-based dark mode. An explicit choice is persisted in
 * localStorage; without one, the OS preference applies.
 *
 * A module singleton (global client state), so the pre-paint script in `app.html` and the
 * app agree. State + actions only (no `$effect`), so it can be unit-tested by importing it
 * directly. The root layout owns the side effect of applying the class to `<html>`.
 */
import { safeGetItem, safeSetItem } from '$lib/storage';

export type Theme = 'light' | 'dark';

const KEY = 'theme';

let current = $state<Theme>('light');

export const theme = {
	/** The theme to apply right now. */
	get current(): Theme {
		return current;
	},
	set(next: Theme) {
		current = next;
		safeSetItem(KEY, next);
	},
	toggle() {
		theme.set(current === 'dark' ? 'light' : 'dark');
	}
};

/**
 * Adopt the stored choice, or the OS preference. Call once on mount; `app.html` has already
 * applied the same result to `<html>` before first paint, so this only syncs the store to it.
 */
export function initTheme(): void {
	const saved = safeGetItem(KEY);
	if (saved === 'light' || saved === 'dark') {
		current = saved;
	} else {
		current = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
	}
}
