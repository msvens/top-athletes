<script lang="ts">
	/**
	 * Title, description, canonical and language alternates, and social preview tags for one
	 * page. Every page renders exactly one, so no page inherits another's description.
	 */
	import { page } from '$app/state';
	import { LANGUAGES, switchLanguagePath, type Language } from '$lib/i18n';
	import { absolute } from '$lib/site';

	let {
		title,
		description,
		lang,
		/** Site-relative image for social previews; the site-wide card by default. */
		image = '/og.png'
	}: { title: string; description: string; lang: Language; image?: string } = $props();

	const path = $derived(page.url.pathname);
	const ogLocale: Record<Language, string> = { en: 'en_US', sv: 'sv_SE' };
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={absolute(path)} />
	{#each LANGUAGES as l (l)}
		<link rel="alternate" hreflang={l} href={absolute(switchLanguagePath(path, l))} />
	{/each}
	<link rel="alternate" hreflang="x-default" href={absolute(switchLanguagePath(path, 'en'))} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Top Athletes" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={absolute(path)} />
	<meta property="og:image" content={absolute(image)} />
	<meta property="og:locale" content={ogLocale[lang]} />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>
