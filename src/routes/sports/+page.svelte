<script lang="ts">
	import { goto } from '$app/navigation';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import SearchField from '$lib/components/ui/SearchField.svelte';
	import Table from '$lib/components/ui/Table/Table.svelte';
	import { localeOf } from '$lib/i18n';
	import { matchesQuery } from '$lib/search';
	import type { TableColumn } from '$lib/components/ui/Table/tableTypes';
	import { sportsTable } from '$lib/ranking/sports';
	import { dataset } from '$lib/stores/dataset.svelte';
	import { settings } from '$lib/stores/settings.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { format, getTranslation } from '$lib/translations';

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang));
	const rows = $derived(
		dataset.data
			? sportsTable(
					dataset.data.sportValues,
					dataset.data.athletes,
					dataset.data.ctx,
					settings.current.weights
				)
			: []
	);
	type Row = ReturnType<typeof sportsTable>[number];
	let query = $state('');
	// Either language's name: "friidrott" and "athletics" both find athletics.
	const shown = $derived(rows.filter((r) => matchesQuery(query, r.name.en, r.name.sv)));
	const collator = $derived(new Intl.Collator(localeOf(lang)));

	const href = (r: Row) => `/sports/${r.id}`;
	const sportName = (r: Row) =>
		r.gender === 'f'
			? `${r.name[lang]} (${t.controls.gender.f.toLowerCase()})`
			: `${r.name[lang]} (${t.controls.gender.m.toLowerCase()})`;

	const columns: TableColumn<Row>[] = $derived([
		{
			id: 'sport',
			header: t.sports.columns.sport,
			cell: sportCell,
			sortValue: (r) => sportName(r),
			compare: (a, b) => collator.compare(sportName(a), sportName(b))
		},
		{
			id: 'athletes',
			header: t.sports.columns.athletes,
			accessor: 'athletes',
			align: 'right',
			sortValue: (r) => r.athletes,
			firstSort: 'desc'
		},
		{
			id: 'pool',
			header: t.sports.columns.pool,
			accessor: (r) => Math.round(r.scores.P),
			sortValue: (r) => r.scores.P,
			firstSort: 'desc',
			align: 'right',
			cellClassName: 'tabular-nums'
		},
		{
			id: 'reach',
			header: t.sports.columns.reach,
			accessor: (r) => Math.round(r.scores.B),
			sortValue: (r) => r.scores.B,
			firstSort: 'desc',
			align: 'right',
			cellClassName: 'tabular-nums'
		},
		{
			id: 'money',
			header: t.sports.columns.money,
			accessor: (r) => Math.round(r.scores.E),
			sortValue: (r) => r.scores.E,
			firstSort: 'desc',
			align: 'right',
			cellClassName: 'tabular-nums text-neutral-400 dark:text-neutral-500'
		},
		{
			id: 'factor',
			header: t.sports.columns.factor,
			accessor: (r) => `×${r.factor.toFixed(2)}`,
			sortValue: (r) => r.factor,
			firstSort: 'desc',
			align: 'right',
			cellClassName: 'tabular-nums font-semibold'
		}
	]);
</script>

<PageHead title={t.sports.heading} description={t.sports.intro} />

{#snippet sportCell(row: Row)}
	<a href={href(row)} class="font-semibold hover:underline">{sportName(row)}</a>
	{#if row.estimates > 0}
		<span class="text-neutral-400 dark:text-neutral-500" title={t.sports.estimates}>*</span>
	{/if}
{/snippet}

<main class="mx-auto max-w-5xl px-4 py-8">
	<h1 class="text-2xl font-bold tracking-tight sm:text-3xl">{t.sports.heading}</h1>
	<p class="mt-3 text-sm text-neutral-600 sm:text-base dark:text-neutral-400">{t.sports.intro}</p>
	{#if dataset.status === 'error'}
		<p class="mt-8 text-center text-neutral-500">{t.notFound.loadError}</p>
	{/if}
	<SearchField
		bind:value={query}
		placeholder={t.filters.findSport}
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
		getRowKey={(r) => `${r.id}:${r.gender}`}
		onRowClick={(r) => goto(href(r))}
		class="mt-4"
	/>
	<p class="mt-3 text-xs text-neutral-500 dark:text-neutral-400">* {t.sports.estimates}</p>
</main>
