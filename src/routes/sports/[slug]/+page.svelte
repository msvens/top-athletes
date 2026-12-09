<script lang="ts">
	import { page } from '$app/state';
	import NotFound from '$lib/components/layout/NotFound.svelte';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import SportView from '$lib/components/sport/SportView.svelte';
	import { ranksAt } from '$lib/ranking/ranking';
	import { sportDetail } from '$lib/ranking/sports';
	import { dataset } from '$lib/stores/dataset.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { settings } from '$lib/stores/settings.svelte';
	import { getTranslation } from '$lib/translations';

	const t = $derived(getTranslation(language.current));
	const slug = $derived(page.params.slug ?? '');

	// A sport's URL slug is its `id` in data/sports.json.
	const sport = $derived(dataset.data?.sportValues.find((s) => s.id === slug) ?? null);
	const view = $derived.by(() => {
		const data = dataset.data;
		if (!data || !sport) return null;
		return {
			sport,
			genders: sportDetail(
				sport,
				data.athletes,
				ranksAt(data.athletes, settings.current, data.ctx, data.defaultTotal),
				data.ctx,
				settings.current.weights
			),
			countries: data.countries
		};
	});
</script>

{#if view}
	<SportView data={view} />
{:else if dataset.status === 'ready'}
	<PageHead title={t.notFound.sport} />
	<main class="px-4">
		<NotFound title={t.notFound.sport} href="/sports" linkLabel={t.notFound.toSports} />
	</main>
{:else}
	<PageHead title={t.sports.heading} />
	<p class="py-12 text-center text-neutral-500">
		{dataset.status === 'error' ? t.notFound.loadError : t.notFound.loading}
	</p>
{/if}
