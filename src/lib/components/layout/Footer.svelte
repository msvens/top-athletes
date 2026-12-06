<script lang="ts">
	import type { Language } from '$lib/i18n';
	import { getTranslation } from '$lib/translations';

	let { lang }: { lang: Language } = $props();

	const t = $derived(getTranslation(lang).footer);
</script>

<footer
	class="border-t border-neutral-200 text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400"
>
	<div class="mx-auto flex max-w-3xl flex-wrap justify-between gap-2 px-4 py-4">
		<span>
			{t.photos} · <a href="/{lang}/credits/" class="underline hover:no-underline">{t.credits}</a>
		</span>
		<span>
			<a href="/{lang}/method/" class="underline hover:no-underline">{t.method}</a> ·
			<a href="/{lang}/sports/" class="underline hover:no-underline">{t.sports}</a>
		</span>
		<a
			href="https://github.com/msvens/top-athletes"
			class="underline hover:no-underline"
			rel="noopener"
		>
			{t.source}
		</a>
	</div>
</footer>
