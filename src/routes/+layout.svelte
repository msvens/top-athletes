<script lang="ts">
	import { onMount } from 'svelte';
	import { preventFieldZoom } from '@msvens/mellow-ui';
	import './layout.css';
	import Footer from '$lib/components/layout/Footer.svelte';
	import Navbar from '$lib/components/layout/Navbar.svelte';
	import TunePanel from '$lib/components/ranking/TunePanel.svelte';
	import { matchingPreset } from '$lib/model/presets';
	import { tune } from '$lib/stores/tune.svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { accountAction, brand, centerItems, iconActions } from '$lib/components/layout/nav';
	import { session } from '$lib/stores/session.svelte';
	import { getTranslation } from '$lib/translations';
	import { dataset } from '$lib/stores/dataset.svelte';
	import { initLanguage, language } from '$lib/stores/language.svelte';
	import { initSettings, persistSettings, settings } from '$lib/stores/settings.svelte';
	import { theme } from '$lib/stores/theme.svelte';

	let { children } = $props();

	// Before any page renders, not on mount: a child's mount code runs before this layout's
	// onMount, so a page translating while loading would get the default language.
	initLanguage();
	initSettings();

	// The layout owns the side effects; the stores stay effect-free.
	onMount(() => {
		preventFieldZoom();
		dataset.load();
		session.load();
		// Applies the class itself and follows the OS while no choice is stored.
		return theme.init();
	});

	$effect(() => {
		document.documentElement.lang = language.current;
	});

	// Save the model settings whenever any of them changes (JSON.stringify reads every field, so
	// the effect tracks the whole object).
	$effect(() => {
		JSON.stringify(settings.current);
		persistSettings();
	});

	// Rebuilt whenever the language or theme changes: every label is translated and the two
	// buttons show the state they would switch to.
	const t = $derived(getTranslation(language.current).navbar);
	const items = $derived(centerItems(language.current));
	const actions = $derived([
		...iconActions(language.current, theme.current, theme.toggle, language.toggle),
		accountAction(language.current, !!session.user, () =>
			goto(session.user ? '/account' : '/signin')
		)
	]);
	// The navbar always names the ranking every page follows: Balanced, another preset or Custom.
	const controls = $derived(getTranslation(language.current).controls);
	const tuneItem = $derived.by(() => {
		const preset = matchingPreset(settings.current);
		return {
			label: t.tune,
			name: preset ? controls.preset[preset].label : controls.customPreset,
			open: tune.open,
			onToggle: tune.toggle
		};
	});
</script>

<div class="flex min-h-screen flex-col">
	<Navbar
		{brand}
		currentPath={page.url.pathname}
		centerItems={items}
		{actions}
		tune={tuneItem}
		menuLabel={t.menu}
	/>
	<TunePanel />
	<div class="flex-1">
		{@render children()}
	</div>
	<Footer />
</div>
