<script lang="ts">
	/**
	 * Site footer: centred, uppercase links, as in msvens/chess. Photo credits live on the About
	 * page.
	 */
	import Link from '$lib/components/ui/Link.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { getTranslation } from '$lib/translations';

	const t = $derived(getTranslation(language.current).footer);

	const linkClass =
		'mx-2 text-xs font-light uppercase text-neutral-600 transition-colors hover:text-neutral-900 sm:text-sm dark:text-neutral-400 dark:hover:text-white';
</script>

<footer class="w-full">
	<div class="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-y-2 px-4 py-6">
		<Link href="/about" color="gray" underline="never" class={linkClass}>{t.about}</Link>
		<Link href="/method" color="gray" underline="never" class={linkClass}>{t.method}</Link>
		<Link href="/feedback" color="gray" underline="never" class={linkClass}>{t.feedback}</Link>
		<Link href="/privacy" color="gray" underline="never" class={linkClass}>{t.privacy}</Link>
		<Link
			href="https://github.com/msvens/top-athletes"
			color="gray"
			underline="never"
			class={linkClass}
		>
			{t.github}
		</Link>
	</div>
</footer>
