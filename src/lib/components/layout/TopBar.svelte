<script lang="ts">
	import { Icon, Moon, Sun } from 'svelte-hero-icons';
	import { page } from '$app/state';
	import { LANGUAGE_KEY, switchLanguagePath, type Language } from '$lib/i18n';
	import { theme } from '$lib/stores/theme.svelte';
	import { getTranslation } from '$lib/translations';

	let { lang }: { lang: Language } = $props();

	const t = $derived(getTranslation(lang));
	const other = $derived<Language>(lang === 'en' ? 'sv' : 'en');

	// Remember the explicit choice so `/` sends this visitor to it next time.
	function rememberLanguage() {
		try {
			localStorage.setItem(LANGUAGE_KEY, other);
		} catch {
			// Not persisted; the link still switches language.
		}
	}
</script>

<header class="border-b border-neutral-200 dark:border-neutral-800">
	<div class="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
		<a href="/{lang}/" class="font-semibold">{t.meta.title}</a>
		<div class="flex items-center gap-4 text-sm">
			<a
				href={switchLanguagePath(page.url.pathname, other)}
				hreflang={other}
				onclick={rememberLanguage}
				class="hover:underline"
			>
				{t.topBar.switchTo}
			</a>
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
