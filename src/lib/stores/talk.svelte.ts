/**
 * The open athlete's votes, shared by the vote buttons in the header and the "What people say"
 * panel under it: the public label and reasons (no names), your own vote, and for the admin the
 * exact totals. State and actions only; the vote buttons call `load` when the athlete or the
 * session changes.
 */
import type { TalkLabel, VoteDirection } from '$lib/model/feedback';

export interface Reason {
	direction: VoteDirection;
	reason: string;
	updatedAt: string;
}
export interface MyVote {
	direction: VoteDirection;
	reason: string;
}

let label = $state<TalkLabel | null>(null);
let count = $state(0);
let reasons = $state<Reason[]>([]);
let mine = $state<MyVote | null>(null);
let totals = $state<{ higher: number; lower: number } | null>(null);
let open = $state(false);

async function getJson<T>(url: string): Promise<T | null> {
	const res = await fetch(url, { headers: { accept: 'application/json' } }).catch(() => null);
	return res?.ok ? ((await res.json()) as T) : null;
}

export const talk = {
	get label() {
		return label;
	},
	get count() {
		return count;
	},
	get reasons() {
		return reasons;
	},
	get mine() {
		return mine;
	},
	get totals() {
		return totals;
	},
	/** "What people say" is open. */
	get open() {
		return open;
	},
	async load(slug: string, signedIn: boolean) {
		const pub = await getJson<{ label: TalkLabel | null; count: number; reasons: Reason[] }>(
			`/api/public/votes/${slug}`
		);
		label = pub?.label ?? null;
		count = pub?.count ?? 0;
		reasons = pub?.reasons ?? [];
		const own = signedIn
			? await getJson<{ mine: MyVote | null; totals: typeof totals }>(`/api/votes/${slug}`)
			: null;
		mine = own?.mine ?? null;
		totals = own?.totals ?? null;
	},
	toggle() {
		open = !open;
	},
	close() {
		open = false;
	}
};
