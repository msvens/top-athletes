<script lang="ts">
	/**
	 * Any URL without a route, and any page that fails to render. Never the raw error text: it
	 * means nothing to a visitor.
	 */
	import { page } from '$app/state';
	import NotFound from '$lib/components/layout/NotFound.svelte';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { getTranslation } from '$lib/translations';

	const t = $derived(getTranslation(language.current).notFound);
</script>

<PageHead title={page.status === 404 ? t.title : t.errorTitle} />
<main class="px-4">
	{#if page.status === 404}
		<NotFound />
	{:else}
		<NotFound title={t.errorTitle} message={t.errorMessage} />
	{/if}
</main>
