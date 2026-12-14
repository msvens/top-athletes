<script lang="ts">
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import PrivacyEn from '$lib/components/privacy/PrivacyEn.svelte';
	import PrivacySv from '$lib/components/privacy/PrivacySv.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { getTranslation } from '$lib/translations';

	const t = $derived(getTranslation(language.current).privacy);
</script>

<PageHead title={t.title} description={t.description} />

<main class="mx-auto max-w-4xl px-4 py-8">
	{#if language.current === 'sv'}
		<PrivacySv />
	{:else}
		<PrivacyEn />
	{/if}
</main>
