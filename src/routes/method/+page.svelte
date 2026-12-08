<script lang="ts">
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import MethodEn from '$lib/components/method/MethodEn.svelte';
	import MethodSv from '$lib/components/method/MethodSv.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { getTranslation } from '$lib/translations';

	const t = $derived(getTranslation(language.current));
	const Method = $derived(language.current === 'sv' ? MethodSv : MethodEn);
</script>

<PageHead title={t.explain.howHeading} description={t.meta.methodDescription} />

<main class="method mx-auto max-w-3xl px-4 py-8">
	<h1 class="text-2xl font-bold tracking-tight sm:text-3xl">{t.explain.howHeading}</h1>
	<Method sportsHref="/sports" />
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
