<script lang="ts">
	import Seo from '$lib/components/layout/Seo.svelte';
	import MethodEn from '$lib/components/method/MethodEn.svelte';
	import MethodSv from '$lib/components/method/MethodSv.svelte';
	import { getTranslation } from '$lib/translations';

	let { data } = $props();

	const t = $derived(getTranslation(data.lang));
	const Method = $derived(data.lang === 'sv' ? MethodSv : MethodEn);
</script>

<Seo
	title="{t.explain.howHeading} · {t.meta.title}"
	description={t.meta.methodDescription}
	lang={data.lang}
/>

<main class="method mx-auto max-w-3xl px-4 py-8">
	<h1 class="text-3xl font-bold tracking-tight">{t.explain.howHeading}</h1>
	<Method sportsHref="/{data.lang}/sports/" />
</main>

<style>
	/* Prose styling for the method text components. */
	.method :global(h2) {
		margin-top: 2rem;
		font-size: 1.125rem;
		font-weight: 600;
	}
	.method :global(p),
	.method :global(dl),
	.method :global(ul),
	.method :global(pre) {
		margin-top: 0.75rem;
	}
	.method :global(dt) {
		margin-top: 1rem;
		font-weight: 600;
	}
	.method :global(dd) {
		margin-top: 0.25rem;
	}
	.method :global(ul) {
		list-style: disc;
		padding-left: 1.25rem;
	}
	.method :global(a) {
		text-decoration: underline;
	}
	.method :global(pre) {
		overflow-x: auto;
		border-radius: 0.25rem;
		padding: 0.75rem;
		font-size: 0.8rem;
		background: var(--color-neutral-100);
	}
	:global(.dark) .method :global(pre) {
		background: var(--color-neutral-900);
	}
</style>
