<script lang="ts">
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import TermsEn from '$lib/components/terms/TermsEn.svelte';
	import TermsSv from '$lib/components/terms/TermsSv.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { getTranslation } from '$lib/translations';

	const t = $derived(getTranslation(language.current).terms);
</script>

<PageHead title={t.title} description={t.description} />

<main class="mx-auto max-w-4xl px-4 py-8">
	{#if language.current === 'sv'}
		<TermsSv />
	{:else}
		<TermsEn />
	{/if}
</main>
