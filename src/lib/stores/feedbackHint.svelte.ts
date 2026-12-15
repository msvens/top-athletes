/**
 * The one-line hint on athlete pages ("Think the rank is wrong? Say why…"). Shown until it has
 * done its job: the visitor voted, sent a flag report, or closed it. Remembered in localStorage,
 * like the theme; state and actions only.
 */
import { safeGetItem, safeSetItem } from '$lib/storage';

const KEY = 'feedbackHintDone';

let done = $state(safeGetItem(KEY) === '1');

export const feedbackHint = {
	get visible(): boolean {
		return !done;
	},
	/** Voted, reported, or closed it: never show it again in this browser. */
	dismiss() {
		done = true;
		safeSetItem(KEY, '1');
	}
};
