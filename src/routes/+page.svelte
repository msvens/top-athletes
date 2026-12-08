<script lang="ts">
	import Home from '$lib/components/home/Home.svelte';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import { dataset } from '$lib/stores/dataset.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { getTranslation } from '$lib/translations';

	const t = $derived(getTranslation(language.current));
</script>

<PageHead description={t.meta.description} />

<main class="mx-auto max-w-5xl px-4 py-10 md:py-16">
	{#if dataset.data}
		<Home data={dataset.data} />
	{:else}
		<p class="mt-8 text-center text-neutral-500">
			{dataset.status === 'error' ? t.notFound.loadError : t.notFound.loading}
		</p>
	{/if}
</main>
