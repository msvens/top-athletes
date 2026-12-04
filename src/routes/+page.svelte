<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { LANGUAGE_KEY, preferredLanguage } from '$lib/i18n';

	// `/` has no content of its own: a static site can't redirect on the server, so the
	// prerendered page picks the language in the browser. The links below cover no-JS
	// visitors and give crawlers a path to both languages.
	onMount(() => {
		let stored: string | null = null;
		try {
			stored = localStorage.getItem(LANGUAGE_KEY);
		} catch {
			// Storage unavailable: fall through to the browser languages.
		}
		goto(`/${preferredLanguage(stored, navigator.languages)}/`, { replaceState: true });
	});
</script>

<svelte:head>
	<title>Top Athletes</title>
	<link rel="alternate" hreflang="en" href="/en/" />
	<link rel="alternate" hreflang="sv" href="/sv/" />
	<link rel="alternate" hreflang="x-default" href="/en/" />
</svelte:head>

<main class="mx-auto max-w-md p-8 text-center">
	<a class="underline" href="/en/">English</a> · <a class="underline" href="/sv/">Svenska</a>
</main>
