<script lang="ts">
	import { goto } from '$app/navigation';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import Table from '$lib/components/ui/Table/Table.svelte';
	import type { TableColumn } from '$lib/components/ui/Table/tableTypes';
	import { decadeTable, type DecadeRow } from '$lib/ranking/decades';
	import { ranksAt } from '$lib/ranking/ranking';
	import { dataset } from '$lib/stores/dataset.svelte';
	import { settings } from '$lib/stores/settings.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { format, getTranslation } from '$lib/translations';

	const t = $derived(getTranslation(language.current));
	const rows = $derived(
		dataset.data
			? decadeTable(
					dataset.data.athletes,
					// Each decade's best athlete at the visitor's settings, like the rest of the site.
					ranksAt(
						dataset.data.athletes,
						settings.current,
						dataset.data.ctx,
						dataset.data.defaultTotal
					),
					dataset.data.ctx.currentYear
				)
			: []
	);

	const columns: TableColumn<DecadeRow>[] = $derived([
		{ id: 'decade', header: t.groups.columns.decade, cell: decadeCell },
		{ id: 'athletes', header: t.groups.columns.athletes, accessor: 'athletes', align: 'right' },
		{ id: 'men', header: t.groups.columns.men, accessor: 'men', align: 'right' },
		{ id: 'women', header: t.groups.columns.women, accessor: 'women', align: 'right' },
		{ id: 'best', header: t.groups.columns.best, cell: bestCell }
	]);
</script>

<PageHead title={t.groups.decades} description={t.groups.decadesIntro} />

{#snippet decadeCell(row: DecadeRow)}
	<a href="/decades/{row.slug}" class="font-semibold hover:underline">
		{format(t.filters.decadeItem, { decade: row.decade })}
	</a>
{/snippet}

{#snippet bestCell(row: DecadeRow)}
	<span class="tabular-nums">{row.best.rank}</span> · {row.best.name}
{/snippet}

<main class="mx-auto max-w-5xl px-4 py-8">
	<h1 class="text-2xl font-bold tracking-tight sm:text-3xl">{t.groups.decades}</h1>
	<p class="mt-3 text-sm text-neutral-600 sm:text-base dark:text-neutral-400">
		{t.groups.decadesIntro}
	</p>
	<p class="mt-2 text-sm text-neutral-500 dark:text-neutral-400">{t.groups.decadesNote}</p>
	{#if dataset.status === 'error'}
		<p class="mt-8 text-center text-neutral-500">{t.notFound.loadError}</p>
	{/if}
	<Table
		data={rows}
		{columns}
		emptyMessage={dataset.status === 'loading' ? t.notFound.loading : ''}
		getRowKey={(r) => r.slug}
		onRowClick={(r) => goto(`/decades/${r.slug}`)}
		class="mt-6"
	/>
</main>
