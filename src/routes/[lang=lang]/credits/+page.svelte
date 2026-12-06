<script lang="ts">
	import Seo from '$lib/components/layout/Seo.svelte';
	import AthletePhoto from '$lib/components/AthletePhoto.svelte';
	import { getTranslation } from '$lib/translations';

	let { data } = $props();

	const t = $derived(getTranslation(data.lang).credits);
</script>

<Seo
	title="{t.heading} · {getTranslation(data.lang).meta.title}"
	description={t.intro}
	lang={data.lang}
/>

<main class="mx-auto max-w-3xl px-4 py-8">
	<h1 class="text-2xl font-bold tracking-tight">{t.heading}</h1>
	<p class="mt-3 text-sm text-neutral-600 dark:text-neutral-400">{t.intro}</p>

	<ul class="mt-6 divide-y divide-neutral-200 text-sm dark:divide-neutral-800">
		{#each data.credits as c (c.slug)}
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
</main>
