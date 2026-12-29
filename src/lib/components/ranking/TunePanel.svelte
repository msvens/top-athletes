<script lang="ts">
	/**
	 * The ranking's dials, in a panel over the right side of whatever page is open. No scrim: the
	 * point is to watch the page behind it change. Every page follows the settings, so the panel
	 * stays open while the visitor moves around; Escape or ✕ closes it.
	 */
	import { XMark } from 'svelte-hero-icons';
	import { IconButton } from '@msvens/mellow-ui';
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
		class="fixed top-16 right-0 bottom-0 z-40 w-full overflow-y-auto border-l-(length:--ui-border-width) border-panel bg-surface-raised p-4 shadow-menu sm:w-[26rem]"
	>
		<div class="flex items-start justify-between gap-4">
			<div>
				<h2 class="font-semibold">{t.show}</h2>
				<p class="text-sm text-fg-muted">{name}</p>
			</div>
			<IconButton icon={XMark} title={t.hide} onclick={tune.close} size="small" />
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
