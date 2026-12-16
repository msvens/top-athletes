<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import AthleteView from '$lib/components/athlete/AthleteView.svelte';
	import NotFound from '$lib/components/layout/NotFound.svelte';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import type { Athlete } from '$lib/model/schema';
	import { athleteStanding } from '$lib/ranking/standing';
	import { presetRanks } from '$lib/ranking/guidance';
	import { dataset } from '$lib/stores/dataset.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { sectionFlag } from '$lib/stores/sectionFlag.svelte';
	import { talk } from '$lib/stores/talk.svelte';
	import { settings } from '$lib/stores/settings.svelte';
	import { LIST_SIZE } from '$lib/model/listSize';
	import { backTarget } from '$lib/navigation/back';
	import { countryBySlug } from '$lib/ranking/countries';
	import { decadeFromSlug } from '$lib/ranking/decades';
	import { format, getTranslation } from '$lib/translations';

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
		// A report form open on one athlete doesn't follow the visitor to the next.
		sectionFlag.close();
		talk.close();
		let cancelled = false;
		fetchAthlete(current).then((result) => {
			if (!cancelled) athlete = result;
		});
		return () => {
			cancelled = true;
		};
	});

	// The page the visitor came from, for the back link. Only navigations inside the site report
	// one; a direct visit or reload leaves it null and the link goes to the ranking.
	let from = $state.raw<URL | null>(null);
	afterNavigate((nav) => {
		// On the first page load `from` exists but its url is null. Reading it threw, which stopped
		// SvelteKit's router: every link on an athlete page then reloaded the whole site.
		const url = nav.from?.url;
		if (url && url.pathname !== page.url.pathname) from = url;
	});
	const back = $derived.by(() => {
		const data = dataset.data;
		const lang = language.current;
		return backTarget(from, {
			ranking: format(t.navbar.ranking, { n: LIST_SIZE }),
			home: t.meta.title,
			sports: t.navbar.sports,
			countries: t.navbar.countries,
			decades: t.navbar.decades,
			sport: (id) => data?.sports[id]?.name[lang] ?? null,
			country: (s) => {
				const code = data ? countryBySlug(s, data.athletes, data.countries) : null;
				return code ? (data?.countries[code]?.[lang] ?? null) : null;
			},
			decade: (s) => {
				const d = decadeFromSlug(s);
				return d === null ? null : format(t.filters.decadeItem, { decade: d });
			},
			athlete: (s) => data?.athletes.find((a) => a.slug === s)?.name ?? null
		});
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
			countries: data.countries,
			back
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
