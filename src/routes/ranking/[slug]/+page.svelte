<script lang="ts">
	import { page } from '$app/state';
	import AthleteView from '$lib/components/athlete/AthleteView.svelte';
	import NotFound from '$lib/components/layout/NotFound.svelte';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import type { Athlete } from '$lib/model/schema';
	import { athleteStanding } from '$lib/ranking/standing';
	import { presetRanks } from '$lib/ranking/guidance';
	import { dataset } from '$lib/stores/dataset.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { settings } from '$lib/stores/settings.svelte';
	import { getTranslation } from '$lib/translations';

	const t = $derived(getTranslation(language.current));
	const slug = $derived(page.params.slug ?? '');

	// The athlete's full file (summary, rationales, achievements); the ranking data has only
	// the slim version. 'missing' when no file exists for the slug.
	let athlete = $state.raw<Athlete | 'missing' | null>(null);

	async function fetchAthlete(slug: string): Promise<Athlete | 'missing'> {
		try {
			const res = await fetch(`/data/athletes/${encodeURIComponent(slug)}.json`);
			return res.ok ? ((await res.json()) as Athlete) : 'missing';
		} catch {
			return 'missing';
		}
	}

	$effect(() => {
		const current = slug;
		athlete = null;
		let cancelled = false;
		fetchAthlete(current).then((result) => {
			if (!cancelled) athlete = result;
		});
		return () => {
			cancelled = true;
		};
	});

	// Ranks under every preset: independent of the visitor's settings, so a separate derived
	// that only recomputes when the athlete changes, not on every slider move.
	const ranks = $derived(
		dataset.data && athlete && athlete !== 'missing'
			? presetRanks(dataset.data, athlete.slug)
			: null
	);

	const view = $derived.by(() => {
		const data = dataset.data;
		if (!data || !athlete || athlete === 'missing') return null;
		const sport = data.sports[athlete.sport];
		const standing = athleteStanding(data, athlete.slug, settings.current);
		if (!sport || !standing || !ranks) return null;
		return {
			athlete,
			standing,
			ranks,
			currentYear: data.ctx.currentYear,
			of: data.athletes.length,
			sport: { id: sport.id, name: sport.name },
			countries: data.countries
		};
	});
</script>

{#if athlete === 'missing'}
	<PageHead title={t.notFound.athlete} />
	<main class="px-4">
		<NotFound title={t.notFound.athlete} href="/" linkLabel={t.notFound.toRanking} />
	</main>
{:else if view}
	<AthleteView data={view} />
{:else}
	<!-- While loading, the title names the section, never "not found". -->
	<PageHead title={t.list.columns.name} />
	<p class="py-12 text-center text-neutral-500">
		{dataset.status === 'error' ? t.notFound.loadError : t.notFound.loading}
	</p>
{/if}
