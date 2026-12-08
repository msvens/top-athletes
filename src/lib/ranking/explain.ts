/**
 * Computed explanations for a ranking: what characterises each band of the list. Computed
 * rather than hand-written, because the ranking changes with every slider move and a fixed
 * narrative would go stale.
 *
 * A band is "strong" or "weak" on a dimension when its average sits well above or below the
 * average of the athletes currently shown; only dimensions with a non-zero weight count.
 */
import type { Dimension } from '$lib/model/score';
import type { Settings } from '$lib/model/settings';
import type { RankingRow } from './ranking';

const DIMS: Dimension[] = ['D', 'P', 'B', 'E', 'C'];

/** Points above/below the average before a dimension is worth mentioning. */
export const NOTABLE = 8;

export interface Drivers {
	lifted: Dimension[];
	heldBack: Dimension[];
}

function averages(rows: RankingRow[]): Record<Dimension, number> {
	const avg = { D: 0, P: 0, B: 0, E: 0, C: 0 };
	for (const r of rows) for (const d of DIMS) avg[d] += r.values[d] / rows.length;
	return avg;
}

/** Dimensions sorted by how far `values` sit from `avg`, kept if beyond the threshold. */
function standouts(
	values: Record<Dimension, number>,
	avg: Record<Dimension, number>,
	settings: Settings,
	max: number
): Drivers {
	const diffs = DIMS.filter((d) => settings.weights[d] > 0).map((d) => ({
		d,
		diff: values[d] - avg[d]
	}));
	return {
		lifted: diffs
			.filter((x) => x.diff >= NOTABLE)
			.sort((a, b) => b.diff - a.diff)
			.slice(0, max)
			.map((x) => x.d),
		heldBack: diffs
			.filter((x) => x.diff <= -NOTABLE)
			.sort((a, b) => a.diff - b.diff)
			.slice(0, max)
			.map((x) => x.d)
	};
}

export interface Band extends Drivers {
	from: number;
	to: number;
	rows: RankingRow[];
	/** Most common sports in the band, most frequent first (at most three). */
	sports: string[];
}

/** Bands of 25 through rank 100, then bands of 100. */
export function bandStarts(count: number): number[] {
	const starts: number[] = [];
	for (let s = 1; s <= count; s += s <= 100 ? 25 : 100) starts.push(s);
	return starts;
}

/**
 * The rows that get the heavier band line under them: the row at each band's last position (25,
 * 50, 75, 100, 200…), or, when that position is inside a tie, the last row of the tie, so tied
 * athletes are never split by the line and the line is drawn once.
 */
export function bandLineAfter(rows: { rank: number; athlete: { slug: string } }[]): Set<string> {
	const out = new Set<string>();
	for (const start of bandStarts(rows.length).slice(1)) {
		let i = start - 2; // the row at position start - 1
		while (i + 1 < rows.length && rows[i + 1].rank === rows[i].rank) i++;
		if (i >= 0 && i < rows.length - 1) out.add(rows[i].athlete.slug);
	}
	return out;
}

export function bands(rows: RankingRow[], settings: Settings): Band[] {
	const avg = averages(rows);
	const starts = bandStarts(rows.length);
	return starts.map((from, i) => {
		const to = Math.min(rows.length, (starts[i + 1] ?? rows.length + 1) - 1);
		const slice = rows.slice(from - 1, to);
		const counts = new Map<string, number>();
		for (const r of slice) counts.set(r.athlete.sport, (counts.get(r.athlete.sport) ?? 0) + 1);
		const sports = [...counts.entries()]
			.sort((a, b) => b[1] - a[1])
			.slice(0, 3)
			.map(([s]) => s);
		// A band that is the whole list has nothing to stand out against.
		const drivers =
			slice.length === rows.length
				? { lifted: [], heldBack: [] }
				: standouts(averages(slice), avg, settings, 2);
		return { from, to, rows: slice, sports, ...drivers };
	});
}
