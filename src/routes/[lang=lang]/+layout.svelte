<script lang="ts">
	import { page } from '$app/state';
	import Footer from '$lib/components/layout/Footer.svelte';
	import TopBar from '$lib/components/layout/TopBar.svelte';
	import { LANGUAGES, switchLanguagePath } from '$lib/i18n';
	import { getTranslation } from '$lib/translations';

	let { data, children } = $props();

	const t = $derived(getTranslation(data.lang));
</script>

<svelte:head>
	<title>{t.meta.title}</title>
	<meta name="description" content={t.meta.description} />
	{#each LANGUAGES as lang (lang)}
		<link rel="alternate" hreflang={lang} href={switchLanguagePath(page.url.pathname, lang)} />
	{/each}
</svelte:head>

<div class="flex min-h-screen flex-col">
	<TopBar lang={data.lang} />
	<div class="flex-1">
		{@render children()}
	</div>
	<Footer lang={data.lang} />
</div>
