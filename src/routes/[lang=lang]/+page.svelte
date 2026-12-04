<script lang="ts">
	import { getTranslation } from '$lib/translations';

	let { data } = $props();

	const t = $derived(getTranslation(data.lang).home);
</script>

<main class="mx-auto max-w-4xl px-4 py-10">
	<h1 class="text-3xl font-bold tracking-tight">{t.heading}</h1>
	<p class="mt-4 text-neutral-600 dark:text-neutral-400">{t.intro}</p>
</main>
