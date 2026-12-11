<script lang="ts">
	import { language } from '$lib/stores/language.svelte';
	import { goto } from '$app/navigation';
	import AthletePhoto from '$lib/components/AthletePhoto.svelte';
	import Flag from '$lib/components/Flag.svelte';
	import Table from '$lib/components/ui/Table/Table.svelte';
	import type { TableColumn } from '$lib/components/ui/Table/tableTypes';
	import { bandLineAfter } from '$lib/ranking/bandLines';
	import type { RankingRow } from '$lib/ranking/ranking';
	import type { Countries, SportInfo } from '$lib/ranking/types';
	import { format, getTranslation } from '$lib/translations';

	let {
		rows,
		filtered = false,
		bands = true,
		emptyMessage,
		sports,
		countries
	}: {
		rows: RankingRow[];
		/** A filter narrows the list: show the overall rank in brackets after the filtered one. */
		filtered?: boolean;
		/** Draw the band lines; off while a name search shows only some of the rows. */
		bands?: boolean;
		/** Shown when there are no rows; default: no athletes match the filters. */
		emptyMessage?: string;
		sports: Record<string, SportInfo>;
		countries: Countries;
	} = $props();

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang));

	// A heavier rule at the end of each band (25, 50, 75, 100, 200…), explained in "How the
	// ranking works".
	const bandEnds = $derived(bands ? bandLineAfter(rows) : new Set<string>());

	const href = (r: RankingRow) => `/ranking/${r.athlete.slug}`;
	const sportName = (id: string) => sports[id]?.name[lang] ?? id;
	const countryName = (code: string) => countries[code]?.[lang] ?? code;
	/** The country the athlete competed for last; the athlete page lists them all. */
	const latest = (r: RankingRow) => r.athlete.countries[r.athlete.countries.length - 1];
	const careerText = (r: RankingRow) => `${r.athlete.career.start}–${r.athlete.career.end ?? ''}`;

	const columns: TableColumn<RankingRow>[] = $derived([
		{ id: 'rank', header: t.list.columns.rank, cell: rankCell, align: 'right' },
		{ id: 'photo', cell: photoCell },
		{
			id: 'name',
			header: t.list.columns.name,
			cell: nameCell
		},
		{
			id: 'sport',
			header: t.list.columns.sport,
			cell: sportCell
		},
		{
			id: 'country',
			header: t.list.columns.country,
			cell: countryCell,
			noWrap: true
		},
		{
			id: 'gender',
			header: t.list.columns.gender,
			// Phones: the gender filter is right above the table, and the athlete page has it.
			desktopOnly: true,
			accessor: (r) => t.list.genderShort[r.athlete.gender],
			align: 'center'
		},
		{
			id: 'career',
			header: t.list.columns.career,
			// Phones: the athlete page has the years, so the table fits a narrow screen.
			desktopOnly: true,
			accessor: careerText,
			noWrap: true,
			cellClassName: 'tabular-nums'
		},
		{
			id: 'score',
			header: t.list.columns.score,
			accessor: (r) => r.total.toFixed(1),
			align: 'right',
			cellClassName: 'tabular-nums'
		}
	]);
</script>

{#snippet rankCell(row: RankingRow)}
	<div class="font-semibold whitespace-nowrap tabular-nums md:text-base">
		{row.tied ? `T${row.rank}` : row.rank}
		{#if filtered}
			<!-- Filtered: the rank within the filter, then the overall rank in brackets. -->
			<span class="text-[8px] font-normal text-neutral-500 md:text-xs dark:text-neutral-400">
				({row.overallRank})
			</span>
		{/if}
	</div>
	{#if row.change !== 0}
		{@const label = format(row.change > 0 ? t.list.up : t.list.down, {
			n: Math.abs(row.change)
		})}
		<div class="text-[8px] text-neutral-500 tabular-nums md:text-[0.65rem]" title={label}>
			<span aria-hidden="true">{row.change > 0 ? '▲' : '▼'}{Math.abs(row.change)}</span>
			<span class="sr-only">{label}</span>
		</div>
	{/if}
{/snippet}

{#snippet photoCell(row: RankingRow)}
	<AthletePhoto
		slug={row.athlete.slug}
		name={row.athlete.name}
		photo={row.athlete.photo}
		sizeClass="size-6 md:size-9"
	/>
{/snippet}

{#snippet nameCell(row: RankingRow)}
	<!-- Phones: long names are cut with an ellipsis so every column fits; the title has it all. -->
	<a
		href={href(row)}
		title={row.athlete.name}
		class="block max-w-[6.5rem] truncate font-semibold hover:underline sm:max-w-[10rem] md:max-w-none"
	>
		{row.athlete.name}
	</a>
{/snippet}

{#snippet sportCell(row: RankingRow)}
	{@const name = sportName(row.athlete.sport)}
	<span title={name} class="block max-w-[4.5rem] truncate sm:max-w-[8rem] md:max-w-none">
		{name}
	</span>
{/snippet}

{#snippet countryCell(row: RankingRow)}
	{@const code = latest(row)}
	<span class="inline-flex items-center gap-1">
		<Flag {code} name={countryName(code)} />
		<span class="text-neutral-500 dark:text-neutral-400">{code}</span>
	</span>
{/snippet}

<Table
	data={rows}
	{columns}
	emptyMessage={emptyMessage ?? t.list.empty}
	getRowKey={(r) => r.athlete.slug}
	onRowClick={(r) => goto(href(r))}
	rowDivider={(r) => bandEnds.has(r.athlete.slug)}
	class="mt-4"
/>
