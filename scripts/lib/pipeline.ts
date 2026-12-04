/**
 * The update pipeline's state machine, kept pure so it can be tested without running Claude.
 * scripts/update.ts does the I/O: it runs the skills and persists this state in research/.
 *
 * Each queued candidate moves  queued → researched → verified,  or ends in rejected / duplicate /
 * failed. `blocked` means its sport (or that sport's values for the gender) is missing; it goes
 * back to queued once score-sport has run.
 */
import { slugify } from '../../src/lib/model/slug';

export type ItemStatus =
	'queued' | 'blocked' | 'researched' | 'verified' | 'rejected' | 'duplicate' | 'failed';

export interface QueueItem {
	name: string;
	sport: string;
	gender: 'm' | 'f';
	why?: string;
	status: ItemStatus;
	/** Re-research of an existing athlete: keep the scores unless the facts changed. */
	refresh?: boolean;
	slug?: string;
	reason?: string;
	/** Proposed English sport name, when the sport is missing. */
	sportName?: string;
	attempts: number;
}

export interface Rejection {
	name: string;
	slug?: string;
	reason: string;
	date: string;
}

export interface Candidate {
	name: string;
	sport: string;
	gender: 'm' | 'f';
	why?: string;
}

/** Research attempts before a candidate is marked failed. One: when in doubt, drop and move on. */
export const MAX_ATTEMPTS = 1;

/** The last JSON object line in a skill's final message: its result contract. */
export function parseResult(text: string | undefined): Record<string, unknown> | null {
	const lines = (text ?? '').trim().split('\n').reverse();
	for (const line of lines) {
		const t = line.trim().replace(/^`+|`+$/g, '');
		if (!t.startsWith('{')) continue;
		try {
			const value: unknown = JSON.parse(t);
			if (value && typeof value === 'object' && 'status' in value) {
				return value as Record<string, unknown>;
			}
		} catch {
			// not the result line; keep looking
		}
	}
	return null;
}

/**
 * Add new candidates to the queue, skipping anyone already queued, already in the data
 * (by slug of the name) or rejected before.
 */
export function mergeCandidates(
	queue: QueueItem[],
	candidates: Candidate[],
	existingSlugs: Set<string>,
	rejected: Rejection[]
): QueueItem[] {
	const seen = new Set([
		...queue.map((q) => slugify(q.name)),
		...existingSlugs,
		...rejected.flatMap((r) => [slugify(r.name), ...(r.slug ? [r.slug] : [])])
	]);
	const added: QueueItem[] = [];
	for (const c of candidates) {
		const key = slugify(c.name);
		if (!key || seen.has(key)) continue;
		seen.add(key);
		added.push({ ...c, status: 'queued', attempts: 0 });
	}
	return [...queue, ...added];
}

/** Apply a research-athlete result to its queue item. */
export function afterResearch(item: QueueItem, result: Record<string, unknown> | null): QueueItem {
	const attempts = item.attempts + 1;
	switch (result?.status) {
		case 'researched':
			return { ...item, attempts, status: 'researched', slug: String(result.slug) };
		case 'rejected':
			return { ...item, attempts, status: 'rejected', reason: String(result.reason ?? '') };
		case 'duplicate':
			return { ...item, attempts, status: 'duplicate', slug: String(result.existing ?? '') };
		case 'missing-sport':
			return {
				...item,
				attempts,
				status: 'blocked',
				sport: String(result.sport ?? item.sport),
				sportName: result.sportName
					? String(result.sportName)
					: result.name
						? String(result.name)
						: item.sportName
			};
		default: {
			const reason = result ? String(result.reason ?? 'failed') : 'no result line';
			return { ...item, attempts, status: attempts >= MAX_ATTEMPTS ? 'failed' : 'queued', reason };
		}
	}
}

/** Apply a verify-athlete result. A refresh is never rejected outright: it stays as it was. */
export function afterVerify(item: QueueItem, result: Record<string, unknown> | null): QueueItem {
	if (result?.status === 'verified') return { ...item, status: 'verified' };
	if (result?.status === 'rejected') {
		return item.refresh
			? { ...item, status: 'failed', reason: `verifier rejected refresh: ${result.reason}` }
			: { ...item, status: 'rejected', reason: String(result.reason ?? '') };
	}
	return { ...item, status: 'failed', reason: 'verifier gave no result' };
}

/** Sports (with gender) that must be scored before blocked or queued items can be researched. */
export function sportsToScore(
	queue: QueueItem[],
	hasValues: (sport: string, gender: 'm' | 'f') => boolean
): { sport: string; gender: 'm' | 'f'; name?: string }[] {
	const out = new Map<string, { sport: string; gender: 'm' | 'f'; name?: string }>();
	for (const q of queue) {
		if (q.status !== 'queued' && q.status !== 'blocked') continue;
		if (hasValues(q.sport, q.gender)) continue;
		out.set(`${q.sport}:${q.gender}`, { sport: q.sport, gender: q.gender, name: q.sportName });
	}
	return [...out.values()];
}

/** Active athletes whose research is older than `maxAgeDays`, as refresh queue items. */
export function refreshItems(
	athletes: {
		slug: string;
		name: string;
		sport: string;
		gender: 'm' | 'f';
		career: { end: number | null };
		researched: string;
	}[],
	queue: QueueItem[],
	today: Date,
	maxAgeDays = 182
): QueueItem[] {
	const queued = new Set(
		queue.filter((q) => q.status === 'queued').map((q) => q.slug ?? slugify(q.name))
	);
	const cutoff = today.getTime() - maxAgeDays * 86_400_000;
	return athletes
		.filter(
			(a) => a.career.end === null && Date.parse(a.researched) < cutoff && !queued.has(a.slug)
		)
		.map((a) => ({
			name: a.name,
			sport: a.sport,
			gender: a.gender,
			slug: a.slug,
			refresh: true,
			status: 'queued' as const,
			attempts: 0
		}));
}

/** Split into consecutive groups of at most `size`. */
export function chunk<T>(items: T[], size: number): T[][] {
	const out: T[][] = [];
	for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
	return out;
}

/**
 * Per-item results from a batch skill's result line
 * (`{"status":"batch","results":[…]}`), keyed by `key(entry)`. Missing entries simply have no
 * result, which the caller treats like a run without a result line.
 */
export function batchResults(
	result: Record<string, unknown> | null,
	key: (entry: Record<string, unknown>) => string
): Map<string, Record<string, unknown>> {
	const entries = Array.isArray(result?.results) ? (result.results as unknown[]) : [];
	return new Map(
		entries
			.filter((e): e is Record<string, unknown> => !!e && typeof e === 'object' && 'status' in e)
			.map((e) => [key(e), e])
	);
}
