<script lang="ts">
	import { goto } from '$app/navigation';
	import Flag from '$lib/components/Flag.svelte';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import SearchField from '$lib/components/ui/SearchField.svelte';
	import Table from '$lib/components/ui/Table/Table.svelte';
	import { localeOf } from '$lib/i18n';
	import { matchesQuery } from '$lib/search';
	import type { TableColumn } from '$lib/components/ui/Table/tableTypes';
	import { countryTable, type CountryRow } from '$lib/ranking/countries';
	import { ranksAt } from '$lib/ranking/ranking';
	import { dataset } from '$lib/stores/dataset.svelte';
	import { settings } from '$lib/stores/settings.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { format, getTranslation } from '$lib/translations';

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang));
	const rows = $derived(
		dataset.data
			? countryTable(
					dataset.data.athletes,
					dataset.data.countries,
					// Each country's best athlete at the visitor's settings, like the rest of the site.
					ranksAt(
						dataset.data.athletes,
						settings.current,
						dataset.data.ctx,
						dataset.data.defaultTotal
					)
				)
			: []
	);
	let query = $state('');
	// Either language's name or the IOC code: "sver", "Sweden" and "SWE" all find Sweden.
	const shown = $derived(rows.filter((r) => matchesQuery(query, r.name.en, r.name.sv, r.code)));
	const collator = $derived(new Intl.Collator(localeOf(lang)));

	const columns: TableColumn<CountryRow>[] = $derived([
		{
			id: 'country',
			header: t.groups.columns.country,
			cell: countryCell,
			sortValue: (r) => r.name[lang],
			compare: (a, b) => collator.compare(a.name[lang], b.name[lang])
		},
		{
			id: 'athletes',
			header: t.groups.columns.athletes,
			accessor: 'athletes',
			align: 'right',
			sortValue: (r) => r.athletes,
			firstSort: 'desc'
		},
		{
			id: 'men',
			header: t.groups.columns.men,
			accessor: 'men',
			align: 'right',
			sortValue: (r) => r.men,
			firstSort: 'desc'
		},
		{
			id: 'women',
			header: t.groups.columns.women,
			accessor: 'women',
			align: 'right',
			sortValue: (r) => r.women,
			firstSort: 'desc'
		},
		{ id: 'best', header: t.groups.columns.best, cell: bestCell, sortValue: (r) => r.best.rank }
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
	<h1 class="text-2xl font-bold tracking-tight sm:text-3xl">{t.groups.countries}</h1>
	<p class="mt-3 text-sm text-neutral-600 sm:text-base dark:text-neutral-400">
		{t.groups.countriesIntro}
	</p>
	{#if dataset.status === 'error'}
		<p class="mt-8 text-center text-neutral-500">{t.notFound.loadError}</p>
	{/if}
	<SearchField
		bind:value={query}
		placeholder={t.filters.findCountry}
		clearLabel={t.filters.clearSearch}
		class="mt-6 max-w-sm"
	/>
	<Table
		data={shown}
		{columns}
		emptyMessage={dataset.status === 'loading'
			? t.notFound.loading
			: query.trim()
				? format(t.filters.noMatches, { query })
				: ''}
		getRowKey={(r) => r.code}
		onRowClick={(r) => goto(`/countries/${r.slug}`)}
		class="mt-4"
	/>
</main>
