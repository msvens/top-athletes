/**
 * Which section's report form is open on the athlete page (one at a time). State and actions only.
 */
import type { FeedbackSection } from '$lib/model/feedback';

let open = $state<FeedbackSection | null>(null);

export const sectionFlag = {
	get open(): FeedbackSection | null {
		return open;
	},
	toggle(section: FeedbackSection) {
		open = open === section ? null : section;
	},
	close() {
		open = null;
	}
};
