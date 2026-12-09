<script lang="ts">
	import { AdjustmentsHorizontal, Icon, Share } from 'svelte-hero-icons';
	import IconButton from '$lib/components/ui/IconButton.svelte';
	import { afterNavigate, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import RankingControls from '$lib/components/ranking/RankingControls.svelte';
	import RankingBands from '$lib/components/ranking/RankingBands.svelte';
	import RankingFilters from '$lib/components/ranking/RankingFilters.svelte';
	import RankingTable from '$lib/components/ranking/RankingTable.svelte';
	import SearchField from '$lib/components/ui/SearchField.svelte';
	import { matchesQuery } from '$lib/search';
	import { LIST_SIZE } from '$lib/model/listSize';
	import { DEFAULT_SETTINGS } from '$lib/model/settings';
	import { matchingPreset } from '$lib/model/presets';
	import { dataset } from '$lib/stores/dataset.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { settings } from '$lib/stores/settings.svelte';
	import { buildRows, isFiltered } from '$lib/ranking/ranking';
	import { decodeSettings, encodeSettings } from '$lib/ranking/shareSettings';
	import { DEFAULT_FILTERS, type Filters } from '$lib/ranking/types';
	import { format, getTranslation } from '$lib/translations';

	const t = $derived(getTranslation(language.current));
	const data = $derived(dataset.data);

	// Filters are page state, as in chess: not stored, not in the URL. The model settings are
	// global and kept in localStorage while they differ from the defaults (the settings store).
	let filters = $state<Filters>({ ...DEFAULT_FILTERS });
	// Page state like the filters: only hides rows, so every athlete keeps their rank.
	let query = $state('');
	let showControls = $state(false);

	const customised = $derived(!settings.isDefault);

	// A shared link (`/ranking?c=30&pk=90`) applies its settings, which then become the
	// visitor's own, and the query is removed so the address is clean again. afterNavigate, not
	// onMount: replaceState throws until the router is ready.
	let fromLink = $state(false);
	afterNavigate(() => {
		const shared = decodeSettings(page.url.searchParams);
		if (!shared) return;
		settings.current = shared;
		fromLink = true;
		replaceState(page.url.pathname, page.state);
	});

	// "Share settings": copy a link carrying the current settings.
	let shareStatus = $state<'idle' | 'copied' | 'failed'>('idle');
	// The Balanced ranking has nothing to encode: its link is just /ranking.
	const shareUrl = $derived.by(() => {
		const query = encodeSettings(settings.current);
		return `${location.origin}/ranking${query ? `?${query}` : ''}`;
	});
	const activePreset = $derived(matchingPreset(settings.current));
	const rankingName = $derived(
		activePreset ? t.controls.preset[activePreset].label : t.controls.custom
	);
	async function share() {
		try {
			await navigator.clipboard.writeText(shareUrl);
			shareStatus = 'copied';
		} catch {
			// Clipboard blocked (e.g. not a secure context): show the link to copy by hand.
			shareStatus = 'failed';
		}
	}
	function restore() {
		settings.reset();
		fromLink = false;
		shareStatus = 'idle';
	}
	// The defaults, not the visitor's settings: the text describes the published ranking.
	const balance = {
		peak: Math.round(DEFAULT_SETTINGS.peakBalance * 100),
		longevity: Math.round((1 - DEFAULT_SETTINGS.peakBalance) * 100)
	};

	const rows = $derived(
		data ? buildRows(data.athletes, settings.current, filters, data.sports, data.ctx) : []
	);
	const shown = $derived(rows.filter((r) => matchesQuery(query, r.athlete.name)));
</script>

<PageHead title={format(t.navbar.ranking, { n: LIST_SIZE })} description={t.meta.description} />

<main class="mx-auto max-w-5xl px-4 py-8">
	<h1 class="text-2xl font-bold tracking-tight sm:text-3xl">{t.home.heading}</h1>
	<p class="mt-3 text-sm text-neutral-600 sm:text-base dark:text-neutral-400">{t.home.intro}</p>

	<details class="mt-4 text-sm">
		<summary class="cursor-pointer text-neutral-600 hover:underline dark:text-neutral-400">
			{t.explain.howHeading}
		</summary>
		<ul class="mt-2 list-disc space-y-1 pl-5 text-neutral-600 dark:text-neutral-400">
			{#each t.explain.how as point (point)}
				<li>{format(point, balance)}</li>
			{/each}
		</ul>
		<h2 class="mt-4 font-medium text-neutral-800 dark:text-neutral-200">
			{t.explain.bandsHeading}
		</h2>
		<div class="mt-2 text-neutral-600 dark:text-neutral-400">
			{#if data}
				<RankingBands {rows} settings={settings.current} sports={data.sports} />
			{/if}
		</div>
		<p class="mt-3">
			<a href="/method" class="underline hover:no-underline">{t.explain.readMore}</a>
		</p>
	</details>

	<div class="mt-8 flex items-center justify-between gap-4 text-sm">
		<span class="text-neutral-500 dark:text-neutral-400">
			{format(t.list.count, { n: rows.length })} ·
			<!-- Always say which ranking this is: the matching preset, as in the dropdown, or Custom. -->
			<span class="text-neutral-700 dark:text-neutral-300">{rankingName}</span>
			{#if fromLink}{t.controls.fromLink}{/if}
			{#if customised}
				·
				<button type="button" onclick={restore} class="underline hover:no-underline">
					{t.controls.resetDefaults}
				</button>
			{/if}
			<IconButton
				icon={Share}
				title={t.controls.share}
				onclick={share}
				size="small"
				class="align-middle"
			/>
			{#if shareStatus === 'copied'}
				<span class="text-neutral-700 dark:text-neutral-300">✓ {t.controls.copied}</span>
			{/if}
		</span>
		<button
			type="button"
			onclick={() => (showControls = !showControls)}
			aria-expanded={showControls}
			aria-controls="ranking-controls"
			class="flex items-center gap-1.5 rounded border border-neutral-300 px-3 py-1.5 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
		>
			<Icon src={AdjustmentsHorizontal} class="size-4" />
			{showControls ? t.controls.hide : t.controls.show}
		</button>
	</div>

	{#if shareStatus === 'failed'}
		<p class="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
			{t.controls.copyThis}
			<input
				readonly
				value={shareUrl}
				onfocus={(e) => e.currentTarget.select()}
				class="ml-1 w-full max-w-md rounded border border-neutral-300 bg-transparent px-2 py-1 text-xs dark:border-neutral-700"
			/>
		</p>
	{/if}

	{#if showControls}
		<div
			id="ranking-controls"
			class="mt-4 rounded border border-neutral-200 p-4 dark:border-neutral-800"
		>
			<RankingControls
				bind:settings={settings.current}
				bind:filters
				{customised}
				onreset={settings.reset}
			/>
		</div>
	{/if}

	{#if data}
		<div class="mt-6">
			<SearchField
				bind:value={query}
				placeholder={t.filters.findAthlete}
				clearLabel={t.filters.clearSearch}
				class="mb-2"
			/>
			<RankingFilters
				bind:filters
				athletes={data.athletes}
				sports={data.sports}
				countries={data.countries}
				currentYear={data.ctx.currentYear}
			/>
			{#if isFiltered(filters)}
				<p class="mt-2 text-xs text-neutral-500 dark:text-neutral-400">{t.filters.rankNote}</p>
			{/if}
			<RankingTable
				rows={shown}
				bands={!query.trim()}
				emptyMessage={query.trim() ? format(t.filters.noMatches, { query }) : undefined}
				filtered={isFiltered(filters)}
				sports={data.sports}
				countries={data.countries}
			/>
		</div>
	{:else}
		<p class="mt-8 text-center text-neutral-500">
			{dataset.status === 'error' ? t.notFound.loadError : t.notFound.loading}
		</p>
	{/if}
</main>
