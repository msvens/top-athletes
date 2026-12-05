/**
 * Sorting for `Table.svelte`, as pure functions. Ported from msvens/chess, without paging and
 * row-count density (this table always shows every row, and density is set per breakpoint).
 */
import type { TableColumn, TableSort } from './tableTypes';

/**
 * Header click cycle: unsorted → first → the other way → unsorted. `first` is `desc` for columns
 * where bigger is the interesting end (a score).
 */
export function nextSort(
	current: TableSort | null,
	columnId: string,
	first: TableSort['direction'] = 'asc'
): TableSort | null {
	const second = first === 'asc' ? 'desc' : 'asc';
	if (current?.columnId !== columnId) return { columnId, direction: first };
	if (current.direction === first) return { columnId, direction: second };
	return null;
}

export function sortRows<T>(rows: T[], columns: TableColumn<T>[], sort: TableSort | null): T[] {
	if (!sort) return rows;
	const column = columns.find((c) => c.id === sort.columnId);
	if (!column?.sortValue) return rows;
	const get = column.sortValue;
	const { compare } = column;
	// Copy before sorting — the caller's array is not ours to reorder.
	if (compare) {
		return [...rows].sort((a, b) => (sort.direction === 'asc' ? compare(a, b) : compare(b, a)));
	}
	return [...rows].sort((a, b) => {
		const av = get(a);
		const bv = get(b);
		if (av < bv) return sort.direction === 'asc' ? -1 : 1;
		if (av > bv) return sort.direction === 'asc' ? 1 : -1;
		return 0;
	});
}

/** Reads a cell's value. Null and undefined render as an em dash placeholder. */
export function cellValue<T>(row: T, column: TableColumn<T>): string {
	const raw =
		typeof column.accessor === 'function'
			? column.accessor(row)
			: column.accessor !== undefined
				? row[column.accessor]
				: undefined;
	if (raw === undefined || raw === null) return '-';
	return String(raw);
}
