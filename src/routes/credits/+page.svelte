<script lang="ts">
	import AthletePhoto from '$lib/components/AthletePhoto.svelte';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import type { Credit } from '$lib/data/export';
	import { language } from '$lib/stores/language.svelte';
	import { getTranslation } from '$lib/translations';

	const t = $derived(getTranslation(language.current).credits);
	const loading = $derived(getTranslation(language.current).notFound);

	// Attribution for every photo on the site, as the Commons licences require.
	let credits = $state.raw<Credit[] | null>(null);
	let failed = $state(false);
	$effect(() => {
		fetch('/data/credits.json')
			.then((res) => (res.ok ? (res.json() as Promise<Credit[]>) : Promise.reject()))
			.then((list) => (credits = list))
			.catch(() => (failed = true));
	});
</script>

<PageHead title={t.heading} description={t.intro} />

<main class="mx-auto max-w-3xl px-4 py-8">
	<h1 class="text-2xl font-bold tracking-tight">{t.heading}</h1>
	<p class="mt-3 text-sm text-neutral-600 dark:text-neutral-400">{t.intro}</p>

	<ul class="mt-6 divide-y divide-neutral-200 text-sm dark:divide-neutral-800">
		{#each credits ?? [] as c (c.slug)}
			<li class="flex items-center gap-3 py-3">
				<AthletePhoto slug={c.slug} name={c.name} photo={true} size={40} />
				<div class="min-w-0">
					<div class="font-medium">{c.name}</div>
					<div class="text-neutral-500 dark:text-neutral-400">
						{t.photo}:
						{#if c.image.authorUrl}
							<a href={c.image.authorUrl} class="underline hover:no-underline" rel="noopener">
								{c.image.author}
							</a>{:else}{c.image.author}{/if},
						{#if c.image.licenseUrl}
							<a
								href={c.image.licenseUrl}
								class="underline hover:no-underline"
								rel="license noopener"
							>
								{c.image.license}
							</a>{:else}{c.image.license}{/if},
						<a href={c.image.page} class="underline hover:no-underline" rel="noopener">{t.via}</a>
					</div>
				</div>
			</li>
		{/each}
	</ul>
	{#if !credits}
		<p class="py-8 text-center text-neutral-500">{failed ? loading.loadError : loading.loading}</p>
	{/if}
</main>
