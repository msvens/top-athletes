<script lang="ts">
	import { goto } from '$app/navigation';
	import Flag from '$lib/components/Flag.svelte';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import Table from '$lib/components/ui/Table/Table.svelte';
	import type { TableColumn } from '$lib/components/ui/Table/tableTypes';
	import { countryTable, type CountryRow } from '$lib/ranking/countries';
	import { dataset } from '$lib/stores/dataset.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { getTranslation } from '$lib/translations';

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang));
	const rows = $derived(
		dataset.data
			? countryTable(dataset.data.athletes, dataset.data.countries, dataset.data.defaultRank)
			: []
	);

	const columns: TableColumn<CountryRow>[] = $derived([
		{ id: 'country', header: t.groups.columns.country, cell: countryCell },
		{ id: 'athletes', header: t.groups.columns.athletes, accessor: 'athletes', align: 'right' },
		{ id: 'men', header: t.groups.columns.men, accessor: 'men', align: 'right' },
		{ id: 'women', header: t.groups.columns.women, accessor: 'women', align: 'right' },
		{ id: 'best', header: t.groups.columns.best, cell: bestCell }
	]);
</script>

<PageHead title={t.groups.countries} description={t.groups.countriesIntro} />

{#snippet countryCell(row: CountryRow)}
	<a
		href="/countries/{row.slug}"
		class="inline-flex items-center gap-2 font-semibold hover:underline"
	>
		<Flag code={row.code} name={row.name[lang]} />{row.name[lang]}
	</a>
{/snippet}

{#snippet bestCell(row: CountryRow)}
	<span class="tabular-nums">{row.best.rank}</span> · {row.best.name}
{/snippet}

<main class="mx-auto max-w-5xl px-4 py-8">
	<h1 class="text-3xl font-bold tracking-tight">{t.groups.countries}</h1>
	<p class="mt-3 text-neutral-600 dark:text-neutral-400">{t.groups.countriesIntro}</p>
	{#if dataset.status === 'error'}
		<p class="mt-8 text-center text-neutral-500">{t.notFound.loadError}</p>
	{/if}
	<Table
		data={rows}
		{columns}
		emptyMessage={dataset.status === 'loading' ? t.notFound.loading : ''}
		getRowKey={(r) => r.code}
		onRowClick={(r) => goto(`/countries/${r.slug}`)}
		class="mt-6"
	/>
</main>
