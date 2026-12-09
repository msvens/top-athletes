<script lang="ts">
	/**
	 * The ranking's dials, in a panel over the right side of whatever page is open. No scrim: the
	 * point is to watch the page behind it change. Every page follows the settings, so the panel
	 * stays open while the visitor moves around; Escape or ✕ closes it.
	 */
	import { Icon, XMark } from 'svelte-hero-icons';
	import { matchingPreset } from '$lib/model/presets';
	import { language } from '$lib/stores/language.svelte';
	import { settings } from '$lib/stores/settings.svelte';
	import { tune } from '$lib/stores/tune.svelte';
	import { getTranslation } from '$lib/translations';
	import RankingControls from './RankingControls.svelte';

	const t = $derived(getTranslation(language.current).controls);
	const preset = $derived(matchingPreset(settings.current));
	const name = $derived(preset ? t.preset[preset].label : t.customPreset);
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && tune.close()} />

{#if tune.open}
	<!-- Below the fixed navbar (h-16), above the page. -->
	<aside
		id="tune-panel"
		aria-label={t.show}
		class="fixed top-16 right-0 bottom-0 z-40 w-full overflow-y-auto border-l border-neutral-200 bg-white p-4 shadow-lg sm:w-[26rem] dark:border-neutral-800 dark:bg-neutral-950"
	>
		<div class="flex items-start justify-between gap-4">
			<div>
				<h2 class="font-semibold">{t.show}</h2>
				<p class="text-sm text-neutral-500 dark:text-neutral-400">{name}</p>
			</div>
			<button
				type="button"
				onclick={tune.close}
				aria-label={t.hide}
				class="rounded p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
			>
				<Icon src={XMark} class="size-5" />
			</button>
		</div>
		<div class="mt-4">
			<RankingControls
				bind:settings={settings.current}
				customised={!settings.isDefault}
				onreset={settings.reset}
			/>
		</div>
	</aside>
{/if}
