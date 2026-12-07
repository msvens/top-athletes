<script lang="ts">
	import AboutEn from '$lib/components/about/AboutEn.svelte';
	import AboutSv from '$lib/components/about/AboutSv.svelte';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { getTranslation } from '$lib/translations';

	const t = $derived(getTranslation(language.current));
</script>

<PageHead title={t.footer.about} description={t.meta.aboutDescription} />

<main class="mx-auto max-w-4xl px-4 py-8">
	{#if language.current === 'sv'}
		<AboutSv />
	{:else}
		<AboutEn />
	{/if}
</main>
