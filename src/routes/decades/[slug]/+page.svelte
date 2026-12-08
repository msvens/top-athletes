<script lang="ts">
	import { page } from '$app/state';
	import NotFound from '$lib/components/layout/NotFound.svelte';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import FilteredRanking from '$lib/components/ranking/FilteredRanking.svelte';
	import { decadeFromSlug } from '$lib/ranking/decades';
	import { activeIn } from '$lib/ranking/ranking';
	import { dataset } from '$lib/stores/dataset.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { format, getTranslation } from '$lib/translations';

	const t = $derived(getTranslation(language.current));
	const data = $derived(dataset.data);
	const decade = $derived(decadeFromSlug(page.params.slug ?? ''));
	// A decade exists if any athlete was active in it (decadeFromSlug only checks the format).
	const exists = $derived(
		!!data &&
			decade !== null &&
			data.athletes.some((a) => activeIn(a.career, decade, data.ctx.currentYear))
	);
	const label = $derived(decade !== null ? format(t.filters.decadeItem, { decade }) : '');
</script>

{#if data && exists && decade !== null}
	<PageHead title={label} />
	<main class="mx-auto max-w-5xl px-4 py-8">
		<a href="/decades" class="text-sm text-neutral-500 hover:underline dark:text-neutral-400">
			{t.groups.backDecades}
		</a>
		<h1 class="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{label}</h1>
		<p class="mt-2 text-sm text-neutral-500 dark:text-neutral-400">{t.groups.decadesNote}</p>
		<FilteredRanking {data} filter={{ decade }} />
	</main>
{:else if data}
	<PageHead title={t.groups.noDecade} />
	<main class="px-4">
		<NotFound title={t.groups.noDecade} href="/decades" linkLabel={t.groups.backDecades} />
	</main>
{:else}
	<PageHead title={t.groups.decades} />
	<p class="py-12 text-center text-neutral-500">
		{dataset.status === 'error' ? t.notFound.loadError : t.notFound.loading}
	</p>
{/if}
