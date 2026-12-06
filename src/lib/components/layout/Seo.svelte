<script lang="ts">
	/**
	 * Title, description and language alternates for one page. Every page renders exactly one, so
	 * no page inherits another's description. No absolute URLs: the repo holds no domain.
	 */
	import { page } from '$app/state';
	import { LANGUAGES, switchLanguagePath } from '$lib/i18n';

	let { title, description }: { title: string; description: string } = $props();

	const path = $derived(page.url.pathname);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	{#each LANGUAGES as l (l)}
		<link rel="alternate" hreflang={l} href={switchLanguagePath(path, l)} />
	{/each}
</svelte:head>
