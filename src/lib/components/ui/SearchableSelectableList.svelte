<script lang="ts">
	/**
	 * A dropdown with a filter box, for lists too long to scan (countries, sports). Ported from msvens/chess (`ui/SearchableSelectableList`).
	 *
	 * Separate from `SelectableList` rather than a flag on it, as in the original:
	 * the filter input, the empty state and the match count are enough extra
	 * structure that folding them together would make both harder to read.
	 */
	import { tick } from 'svelte';
	import { ChevronDown, Icon } from 'svelte-hero-icons';
	import { clickOutside } from '$lib/attachments/clickOutside';
	import { escapeKey } from '$lib/attachments/escapeKey';
	import {
		DEFAULT_LIST_THRESHOLDS,
		filterItems,
		resolveListDensity,
		type ListDensity,
		type ListDensityThresholds,
		type SelectableListItem
	} from './listItems';

	interface SearchableSelectableListProps {
		items: SelectableListItem[];
		selectedId: string | number | null;
		onSelect: (id: string | number) => void;
		title?: string;
		/** Trigger text when nothing is selected. */
		placeholder: string;
		/** Placeholder and accessible name for the filter input. */
		filterPlaceholder: string;
		/** Shown when the filter matches nothing. */
		noResultsLabel: string;
		/** Match count under a filtered list. `{shown}` and `{total}` are substituted. */
		resultCountTemplate: string;
		class?: string;
		density?: ListDensity;
		densityThresholds?: ListDensityThresholds;
	}

	let {
		items,
		selectedId,
		onSelect,
		title,
		placeholder,
		filterPlaceholder,
		noResultsLabel,
		resultCountTemplate,
		class: cls = '',
		density,
		densityThresholds = DEFAULT_LIST_THRESHOLDS
	}: SearchableSelectableListProps = $props();

	let open = $state(false);
	let filter = $state('');
	let input = $state<HTMLInputElement | null>(null);

	let effectiveDensity = $derived(resolveListDensity(density, items.length, densityThresholds));
	let selectedItem = $derived(items.find((item) => item.id === selectedId));
	let filtered = $derived(filterItems(items, filter));

	const densityClasses: Record<
		ListDensity,
		{
			triggerPadding: string;
			itemPadding: string;
			subtitleSize: string;
			lineHeight: string;
		}
	> = {
		compact: {
			triggerPadding: 'px-3 py-1.5',
			itemPadding: 'px-3 py-1',
			subtitleSize: 'text-xs',
			lineHeight: 'leading-tight'
		},
		normal: {
			triggerPadding: 'px-3 py-2',
			itemPadding: 'px-3 py-1.5',
			subtitleSize: 'text-xs',
			lineHeight: 'leading-normal'
		},
		comfortable: {
			triggerPadding: 'px-4 py-3',
			itemPadding: 'px-4 py-3',
			subtitleSize: 'text-xs',
			lineHeight: 'leading-relaxed'
		}
	};

	let d = $derived(densityClasses[effectiveDensity]);
	// As in `SelectableList`: small text on phones whatever the density.
	const fontSize = 'text-xs md:text-sm';

	function close() {
		open = false;
		// Clear the filter on close so reopening starts from the whole list rather
		// than a stale search the user has forgotten about.
		filter = '';
	}

	async function toggle() {
		open = !open;
		if (!open) {
			filter = '';
			return;
		}
		// Focus after the panel exists, so typing can start immediately.
		await tick();
		input?.focus();
	}

	function select(id: string | number) {
		onSelect(id);
		close();
	}
</script>

<div class="relative {cls}" {@attach clickOutside(close)} {@attach escapeKey(close)}>
	{#if title}
		<h2 class="mb-2 text-xs font-semibold text-neutral-500 dark:text-neutral-400">{title}</h2>
	{/if}

	<button
		onclick={toggle}
		aria-expanded={open}
		aria-haspopup="listbox"
		class="flex w-full items-center justify-between rounded-lg border border-neutral-300 bg-white text-left transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-950 dark:hover:bg-neutral-800 {d.triggerPadding} {fontSize} {d.lineHeight}"
	>
		<span class="text-neutral-900 dark:text-neutral-200">
			{selectedItem?.label ?? placeholder}
		</span>
		<Icon
			src={ChevronDown}
			class="h-4 w-4 text-neutral-500 transition-transform dark:text-neutral-400 {open
				? 'rotate-180'
				: ''}"
			aria-hidden="true"
		/>
	</button>

	{#if open}
		<div
			class="absolute z-50 mt-2 w-full overflow-hidden rounded-lg border border-neutral-300 bg-white shadow-lg dark:border-neutral-700 dark:bg-neutral-950"
		>
			<div class="border-b border-neutral-200 p-2 dark:border-neutral-700">
				<input
					bind:this={input}
					bind:value={filter}
					type="text"
					placeholder={filterPlaceholder}
					aria-label={filterPlaceholder}
					class="w-full rounded border border-neutral-300 bg-neutral-50 px-3 py-2 text-xs text-neutral-900 placeholder-neutral-500 focus:ring-2 focus:ring-blue-500 focus:outline-none md:text-sm dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-200 dark:placeholder-neutral-400"
				/>
			</div>

			<div class="max-h-60 overflow-y-auto" role="listbox">
				{#each filtered as item (item.id)}
					{@const selected = item.id === selectedId}
					<button
						role="option"
						aria-selected={selected}
						onclick={() => select(item.id)}
						title={item.tooltip}
						class="w-full text-left transition-colors {d.itemPadding} {fontSize} {d.lineHeight} {selected
							? 'bg-neutral-50 text-neutral-900 dark:bg-neutral-900 dark:text-neutral-200'
							: 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800'}"
					>
						<div>{item.label}</div>
						{#if item.subtitle}
							<div class="mt-0.5 text-neutral-500 dark:text-neutral-400 {d.subtitleSize}">
								{item.subtitle}
							</div>
						{/if}
					</button>
				{:else}
					<div
						class="text-center text-neutral-500 dark:text-neutral-400 {d.itemPadding} {fontSize}"
					>
						{noResultsLabel}
					</div>
				{/each}
			</div>

			{#if filter}
				<div
					class="border-t border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-400"
				>
					{resultCountTemplate
						.replace('{shown}', String(filtered.length))
						.replace('{total}', String(items.length))}
				</div>
			{/if}
		</div>
	{/if}
</div>
