<script lang="ts">
	import { Icon, Moon, Sun } from 'svelte-hero-icons';
	import { language } from '$lib/stores/language.svelte';
	import { theme } from '$lib/stores/theme.svelte';
	import { getTranslation } from '$lib/translations';

	const t = $derived(getTranslation(language.current));
</script>

<header class="border-b border-neutral-200 dark:border-neutral-800">
	<div class="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
		<a href="/" class="font-semibold">{t.meta.title}</a>
		<div class="flex items-center gap-4 text-sm">
			<!-- A saved preference, not a URL: the same page switches in place. -->
			<button type="button" onclick={language.toggle} class="hover:underline">
				{t.topBar.switchTo}
			</button>
			<button
				type="button"
				onclick={theme.toggle}
				aria-label={t.topBar.toggleTheme}
				title={t.topBar.toggleTheme}
				class="rounded p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800"
			>
				<Icon src={theme.current === 'dark' ? Sun : Moon} class="size-5" />
			</button>
		</div>
	</div>
</header>
