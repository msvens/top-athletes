<script lang="ts" generics="T">
	/**
	 * A generic sortable table, ported from msvens/chess (`ui/Table`). Sorting lives in
	 * `tableView.ts` as pure functions; this file is layout.
	 *
	 * Differences from the chess original:
	 *  - Density is set per breakpoint with Tailwind classes, not a `MediaQuery`: the same result
	 *    in CSS alone. Phones get chess's `micro` density (10px text, tight padding).
	 *  - No paging: every row is shown.
	 *  - `rowDivider` applies only while unsorted: it marks cut-offs in the table's own order
	 *    (the ranking bands), which mean nothing once the visitor sorts by another column.
	 */
	import { untrack } from 'svelte';
	import { cellValue, nextSort, sortRows } from './tableView';
	import type { TableColumn, TableSort } from './tableTypes';

	interface TableProps {
		data: T[];
		columns: TableColumn<T>[];
		emptyMessage: string;
		getRowKey: (row: T) => string | number;
		/** Makes the whole row clickable. Keep a real link in a cell for keyboard users. */
		onRowClick?: (row: T) => void;
		/** Draws a heavier rule under a row (while unsorted). */
		rowDivider?: (row: T) => boolean;
		defaultSort?: TableSort;
		class?: string;
	}

	let {
		data,
		columns,
		emptyMessage,
		getRowKey,
		onRowClick,
		rowDivider,
		defaultSort,
		class: cls = ''
	}: TableProps = $props();

	// `defaultSort` seeds the sort; after that it is the visitor's.
	let sort = $state<TableSort | null>(untrack(() => defaultSort) ?? null);

	const sorted = $derived(sortRows(data, columns, sort));

	const alignClasses = { left: 'text-left', center: 'text-center', right: 'text-right' } as const;
	const cellPad = 'px-0.5 py-0.5 md:px-2 md:py-1.5';

	function columnClasses(column: TableColumn<T>) {
		return [
			alignClasses[column.align ?? 'left'],
			column.noWrap ? 'whitespace-nowrap' : '',
			column.desktopOnly ? 'hidden md:table-cell' : ''
		].join(' ');
	}

	function rowClasses(row: T, index: number) {
		return [
			!sort && rowDivider?.(row)
				? 'border-b-2 border-neutral-400 dark:border-neutral-600'
				: 'border-b border-neutral-200 dark:border-neutral-800',
			// Zebra and hover as in the chess table.
			index % 2 === 1 ? 'bg-neutral-50 dark:bg-neutral-800/30' : '',
			'transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-700/30',
			onRowClick ? 'cursor-pointer' : ''
		].join(' ');
	}
</script>

{#if data.length === 0}
	<p class="py-8 text-center text-neutral-500">{emptyMessage}</p>
{:else}
	<!-- Overflow stays inside this box: a table too wide for a phone scrolls on its own, and never
	     makes the page (and the navbar with it) wider than the screen. `cls` goes on the box, so a
	     margin passed in spaces the whole table as before. -->
	<div class="w-full overflow-x-auto {cls}">
		<table class="w-full text-[10px] leading-tight md:text-sm md:leading-normal">
			<thead>
				<tr class="border-b border-neutral-300 dark:border-neutral-700">
					{#each columns as column (column.id)}
						{@const active = sort?.columnId === column.id}
						<th
							scope="col"
							style={column.width ? `width: ${column.width}` : undefined}
							class="{cellPad} font-medium text-neutral-600 dark:text-neutral-400 {columnClasses(
								column
							)} {column.headerClassName ?? ''}"
							aria-sort={column.sortValue
								? active
									? sort?.direction === 'asc'
										? 'ascending'
										: 'descending'
									: 'none'
								: undefined}
						>
							{#if column.sortValue}
								<button
									type="button"
									class="inline-flex items-center gap-0.5 hover:text-neutral-900 dark:hover:text-neutral-100"
									onclick={() => (sort = nextSort(sort, column.id, column.firstSort))}
								>
									{#if column.headerSnippet}{@render column.headerSnippet(
											column
										)}{:else}{column.header ?? ''}{/if}
									<span aria-hidden="true" class="w-2 text-[0.6rem]">
										{active ? (sort?.direction === 'asc' ? '▲' : '▼') : ''}
									</span>
								</button>
							{:else if column.headerSnippet}
								{@render column.headerSnippet(column)}
							{:else}
								{column.header ?? ''}
							{/if}
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each sorted as row, index (getRowKey(row))}
					<tr
						class={rowClasses(row, index)}
						onclick={onRowClick ? () => onRowClick(row) : undefined}
					>
						{#each columns as column (column.id)}
							<td
								class="{cellPad} align-middle {columnClasses(column)} {column.cellClassName ?? ''}"
							>
								{#if column.cell}{@render column.cell(row)}{:else}{cellValue(row, column)}{/if}
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
{/if}
