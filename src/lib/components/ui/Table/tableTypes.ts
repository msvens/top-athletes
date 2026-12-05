/**
 * Column and prop types for `Table.svelte`.
 *
 * Kept out of the component so column definitions can be built and unit-tested
 * without rendering, which is how most of the interesting logic (sort values,
 * formatting) gets covered.
 */
import type { Snippet } from 'svelte';

export type TableAlign = 'left' | 'center' | 'right';

export interface TableColumn<T> {
	/** Stable identity for keying and for the sort state. */
	id: string;

	/** Header text. */
	header?: string;
	/**
	 * Escape hatch for a header needing markup. Wins over `header`.
	 */
	headerSnippet?: Snippet<[TableColumn<T>]>;

	/** Where the cell's value comes from: a property name, or a function of the row. */
	accessor?: keyof T | ((row: T) => unknown);
	/** For cells that need markup (a link, a flag). Wins over `accessor`. */
	cell?: Snippet<[T]>;

	align?: TableAlign;
	/** Hidden below the md breakpoint; put the information elsewhere in the row for phones. */
	desktopOnly?: boolean;
	noWrap?: boolean;
	/** CSS width, e.g. '28%'. */
	width?: string;
	headerClassName?: string;
	cellClassName?: string;

	/**
	 * Makes the column sortable by extracting a comparable value.
	 * Presence of this is what marks a column sortable.
	 */
	sortValue?: (row: T) => string | number;
	/** Direction of the first click (default `asc`). */
	firstSort?: 'asc' | 'desc';
	/**
	 * Orders two rows ascending, in place of comparing their `sortValue`s: for
	 * text that plain `<` gets wrong, such as Swedish names (Ä before Å).
	 * `sortValue` still marks the column sortable.
	 */
	compare?: (a: T, b: T) => number;
}

export interface TableSort {
	columnId: string;
	direction: 'asc' | 'desc';
}
