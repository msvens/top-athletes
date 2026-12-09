/**
 * Whether the Tune panel (the ranking's dials) is open. State and actions only; the panel is
 * global, so it stays open while the visitor moves between pages and watches each one change.
 */
let open = $state(false);

export const tune = {
	get open(): boolean {
		return open;
	},
	toggle() {
		open = !open;
	},
	close() {
		open = false;
	}
};
