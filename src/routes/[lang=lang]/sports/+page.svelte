<script lang="ts">
	import Seo from '$lib/components/layout/Seo.svelte';
	import { goto } from '$app/navigation';
	import Table from '$lib/components/ui/Table/Table.svelte';
	import type { TableColumn } from '$lib/components/ui/Table/tableTypes';
	import { getTranslation } from '$lib/translations';

	let { data } = $props();

	const t = $derived(getTranslation(data.lang));
	type Row = (typeof data.rows)[number];

	const href = (r: Row) => `/${data.lang}/sports/${r.id}/`;
	const sportName = (r: Row) =>
		r.gender === 'f'
			? `${r.name[data.lang]} (${t.controls.gender.f.toLowerCase()})`
			: `${r.name[data.lang]} (${t.controls.gender.m.toLowerCase()})`;

	const columns: TableColumn<Row>[] = $derived([
		{ id: 'sport', header: t.sports.columns.sport, cell: sportCell },
		{ id: 'athletes', header: t.sports.columns.athletes, accessor: 'athletes', align: 'right' },
		{
			id: 'pool',
			header: t.sports.columns.pool,
			accessor: (r) => Math.round(r.scores.P),
			align: 'right',
			cellClassName: 'tabular-nums'
		},
		{
			id: 'reach',
			header: t.sports.columns.reach,
			accessor: (r) => Math.round(r.scores.B),
			align: 'right',
			cellClassName: 'tabular-nums'
		},
		{
			id: 'money',
			header: t.sports.columns.money,
			accessor: (r) => Math.round(r.scores.E),
			align: 'right',
			cellClassName: 'tabular-nums text-neutral-400 dark:text-neutral-500'
		},
		{
			id: 'factor',
			header: t.sports.columns.factor,
			accessor: (r) => `×${r.factor.toFixed(2)}`,
			align: 'right',
			cellClassName: 'tabular-nums font-semibold'
		}
	]);
</script>

<Seo title="{t.sports.heading} · {t.meta.title}" description={t.sports.intro} lang={data.lang} />

{#snippet sportCell(row: Row)}
	<a href={href(row)} class="font-semibold hover:underline">{sportName(row)}</a>
	{#if row.estimates > 0}
		<span class="text-neutral-400 dark:text-neutral-500" title={t.sports.estimates}>*</span>
	{/if}
{/snippet}

<main class="mx-auto max-w-5xl px-4 py-8">
	<h1 class="text-3xl font-bold tracking-tight">{t.sports.heading}</h1>
	<p class="mt-3 text-neutral-600 dark:text-neutral-400">{t.sports.intro}</p>
	<Table
		data={data.rows}
		{columns}
		emptyMessage=""
		getRowKey={(r) => `${r.id}:${r.gender}`}
		onRowClick={(r) => goto(href(r))}
		class="mt-6"
	/>
	<p class="mt-3 text-xs text-neutral-500 dark:text-neutral-400">* {t.sports.estimates}</p>
</main>
