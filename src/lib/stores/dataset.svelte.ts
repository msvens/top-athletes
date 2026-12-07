/**
 * The site's data, fetched once from `static/data/` (written by `pnpm data:export`): the slim
 * athletes, sport names and countries for the ranking, and the full sport values that the
 * scoring context and the sport pages need. Athlete pages fetch their own full file on top.
 *
 * A module singleton with state and actions only, like the theme and language stores; the
 * root layout calls `load()` once.
 */
import type { Sport } from '$lib/model/schema';
import { prepareDataset, type Dataset } from '$lib/data/dataset';
import type { RankingData } from '$lib/data/export';

export type DatasetStatus = 'idle' | 'loading' | 'ready' | 'error';

let status = $state<DatasetStatus>('idle');
let loaded = $state.raw<Dataset | null>(null);

async function fetchJson<T>(path: string, fetchFn: typeof fetch): Promise<T> {
	const res = await fetchFn(path);
	if (!res.ok) throw new Error(`${path}: ${res.status}`);
	return (await res.json()) as T;
}

export const dataset = {
	get status(): DatasetStatus {
		return status;
	},
	/** The data, once `status` is `ready`. */
	get data(): Dataset | null {
		return loaded;
	},
	async load(fetchFn: typeof fetch = fetch): Promise<void> {
		if (status === 'loading' || status === 'ready') return;
		status = 'loading';
		try {
			const [ranking, sportValues] = await Promise.all([
				fetchJson<RankingData>('/data/ranking.json', fetchFn),
				fetchJson<Sport[]>('/data/sports.json', fetchFn)
			]);
			loaded = prepareDataset(ranking, sportValues);
			status = 'ready';
		} catch {
			status = 'error';
		}
	}
};
