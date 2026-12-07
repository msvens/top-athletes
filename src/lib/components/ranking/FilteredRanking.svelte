<script lang="ts">
	/**
	 * The ranking narrowed to one group (a country, a decade), at the visitor's current settings:
	 * the counts, then the table with each athlete's overall rank in brackets.
	 */
	import type { Dataset } from '$lib/data/dataset';
	import { buildRows } from '$lib/ranking/ranking';
	import { DEFAULT_FILTERS, type Filters } from '$lib/ranking/types';
	import { language } from '$lib/stores/language.svelte';
	import { settings } from '$lib/stores/settings.svelte';
	import { format, getTranslation } from '$lib/translations';
	import RankingTable from './RankingTable.svelte';

	let { data, filter }: { data: Dataset; filter: Partial<Filters> } = $props();

	const t = $derived(getTranslation(language.current));
	const rows = $derived(
		buildRows(
			data.athletes,
			settings.current,
			{ ...DEFAULT_FILTERS, ...filter },
			data.sports,
			data.ctx
		)
	);
	const men = $derived(rows.filter((r) => r.athlete.gender === 'm').length);
</script>

<p class="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
	{format(t.groups.counts, { n: rows.length, m: men, w: rows.length - men })}
</p>
<p class="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{t.filters.rankNote}</p>
<RankingTable {rows} filtered sports={data.sports} countries={data.countries} />
