<script lang="ts">
	import { AdjustmentsHorizontal, Icon } from 'svelte-hero-icons';
	import { afterNavigate, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import RankingControls from '$lib/components/ranking/RankingControls.svelte';
	import RankingBands from '$lib/components/ranking/RankingBands.svelte';
	import RankingFilters from '$lib/components/ranking/RankingFilters.svelte';
	import RankingTable from '$lib/components/ranking/RankingTable.svelte';
	import { DEFAULT_SETTINGS, type Settings } from '$lib/model/settings';
	import { dataset } from '$lib/stores/dataset.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { buildRows, isFiltered } from '$lib/ranking/ranking';
	import { DEFAULT_FILTERS, type Filters } from '$lib/ranking/types';
	import { decodeState, encodeState } from '$lib/ranking/urlState';
	import { format, getTranslation } from '$lib/translations';

	const t = $derived(getTranslation(language.current));
	const data = $derived(dataset.data);

	const defaults = () => ({
		settings: structuredClone(DEFAULT_SETTINGS),
		filters: { ...DEFAULT_FILTERS }
	});

	// A shared link's settings and filters live in the query string.
	let settings = $state<Settings>(defaults().settings);
	let filters = $state<Filters>(defaults().filters);
	let urlReady = $state(false);
	let showControls = $state(false);

	// Not onMount: replaceState throws until the router has finished hydrating, and the effect
	// below would fire in the same flush. afterNavigate runs once that initial navigation is done.
	afterNavigate(() => {
		({ settings, filters } = decodeState(page.url.searchParams));
		urlReady = true;
	});

	const query = $derived(encodeState(settings, filters).toString());
	const customised = $derived(query !== '');

	// Keep the URL in step with the controls, so the current ranking can be shared as a link.
	$effect(() => {
		if (!urlReady) return;
		if (query !== location.search.slice(1)) {
			replaceState(query ? `?${query}` : page.url.pathname, page.state);
		}
	});

	function reset() {
		({ settings, filters } = defaults());
	}

	const rows = $derived(
		data ? buildRows(data.athletes, settings, filters, data.sports, data.ctx) : []
	);
</script>

<PageHead description={t.meta.description} />

<main class="mx-auto max-w-5xl px-4 py-8">
	<h1 class="text-3xl font-bold tracking-tight">{t.home.heading}</h1>
	<p class="mt-3 text-neutral-600 dark:text-neutral-400">{t.home.intro}</p>

	<details class="mt-4 text-sm">
		<summary class="cursor-pointer text-neutral-600 hover:underline dark:text-neutral-400">
			{t.explain.howHeading}
		</summary>
		<ul class="mt-2 list-disc space-y-1 pl-5 text-neutral-600 dark:text-neutral-400">
			{#each t.explain.how as point (point)}
				<li>{point}</li>
			{/each}
		</ul>
		<h2 class="mt-4 font-medium text-neutral-800 dark:text-neutral-200">
			{t.explain.bandsHeading}
		</h2>
		<div class="mt-2 text-neutral-600 dark:text-neutral-400">
			{#if data}
				<RankingBands {rows} {settings} sports={data.sports} />
			{/if}
		</div>
		<p class="mt-3">
			<a href="/method" class="underline hover:no-underline">{t.explain.readMore}</a>
		</p>
	</details>

	<div class="mt-8 flex items-center justify-between gap-4 text-sm">
		<span class="text-neutral-500 dark:text-neutral-400">
			{format(t.list.count, { n: rows.length })}
			{#if customised}
				· {t.controls.custom} ·
				<button type="button" onclick={reset} class="underline hover:no-underline">
					{t.controls.reset}
				</button>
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

	{#if showControls}
		<div
			id="ranking-controls"
			class="mt-4 rounded border border-neutral-200 p-4 dark:border-neutral-800"
		>
			<RankingControls bind:settings bind:filters {customised} onreset={reset} />
		</div>
	{/if}

	{#if data}
		<div class="mt-6">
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
				{rows}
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
