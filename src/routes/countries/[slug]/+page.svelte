<script lang="ts">
	import { page } from '$app/state';
	import Flag from '$lib/components/Flag.svelte';
	import NotFound from '$lib/components/layout/NotFound.svelte';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import FilteredRanking from '$lib/components/ranking/FilteredRanking.svelte';
	import { countryBySlug } from '$lib/ranking/countries';
	import { dataset } from '$lib/stores/dataset.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { getTranslation } from '$lib/translations';

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang));
	const data = $derived(dataset.data);
	const code = $derived(
		data ? countryBySlug(page.params.slug ?? '', data.athletes, data.countries) : null
	);
	const name = $derived(code && data ? (data.countries[code]?.[lang] ?? code) : '');
</script>

{#if data && code}
	<PageHead title={name} />
	<main class="mx-auto max-w-5xl px-4 py-8">
		<a href="/countries" class="text-sm text-neutral-500 hover:underline dark:text-neutral-400">
			{t.groups.backCountries}
		</a>
		<h1 class="mt-4 flex items-center gap-3 text-2xl font-bold tracking-tight sm:text-3xl">
			<Flag {code} {name} />{name}
		</h1>
		<FilteredRanking {data} filter={{ country: code }} />
	</main>
{:else if data}
	<PageHead title={t.groups.noCountry} />
	<main class="px-4">
		<NotFound title={t.groups.noCountry} href="/countries" linkLabel={t.groups.backCountries} />
	</main>
{:else}
	<PageHead title={t.groups.countries} />
	<p class="py-12 text-center text-neutral-500">
		{dataset.status === 'error' ? t.notFound.loadError : t.notFound.loading}
	</p>
{/if}
