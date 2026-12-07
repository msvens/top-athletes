<script lang="ts">
	/**
	 * A page's title and description, as search results show them: one place for the site-name
	 * suffix, so every page reads the same. Ported from msvens/chess.
	 *
	 * Pages whose data loads asynchronously name the section while loading, never "not found".
	 * `NotFound` adds noindex itself.
	 */
	import { language } from '$lib/stores/language.svelte';
	import { getTranslation } from '$lib/translations';

	let {
		title,
		description,
		noindex = false
	}: {
		/** Without one, the title is just the site's name. */
		title?: string;
		description?: string;
		noindex?: boolean;
	} = $props();

	const site = $derived(getTranslation(language.current).meta.title);
</script>

<svelte:head>
	<title>{title ? `${title} · ${site}` : site}</title>
	{#if description}
		<meta name="description" content={description} />
	{/if}
	{#if noindex}
		<meta name="robots" content="noindex" />
	{/if}
</svelte:head>
