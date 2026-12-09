/**
 * The list's size as a name: "Top 500" while there are 500–599 athletes. Rounded down so it never
 * promises athletes the list doesn't have, and never reads like an unfinished "Top 503".
 */
export function roundedListSize(count: number): number {
	return Math.max(100, Math.floor(count / 100) * 100);
}

/** The rounded size of the list this build serves. */
export const LIST_SIZE = roundedListSize(__ATHLETE_COUNT__);
