/**
 * The ranking table's band lines: a heavier line after ranks 25, 50, 75, 100, then every 100, so
 * the long list is easier to scan.
 */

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
