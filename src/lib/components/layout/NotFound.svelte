<script lang="ts">
	/**
	 * What a visitor sees instead of a page that isn't there: a wrong URL, or a slug that matches
	 * nothing. Ported from msvens/chess. The site answers every path with the app (a 200), so it
	 * tells search engines not to index the address.
	 */
	import { language } from '$lib/stores/language.svelte';
	import { getTranslation } from '$lib/translations';

	let {
		title,
		message,
		href = '/athletes',
		linkLabel
	}: { title?: string; message?: string; href?: string; linkLabel?: string } = $props();

	const t = $derived(getTranslation(language.current).notFound);
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="mx-auto max-w-md py-12 text-center">
	<h1 class="text-2xl font-semibold">{title ?? t.title}</h1>
	{#if message !== undefined || title === undefined}
		<p class="mt-3 text-neutral-600 dark:text-neutral-400">{message ?? t.message}</p>
	{/if}
	<a {href} class="mt-6 inline-block underline hover:no-underline">{linkLabel ?? t.home}</a>
</div>
