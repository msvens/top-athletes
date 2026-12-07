<script lang="ts">
	import { onMount } from 'svelte';
	import './layout.css';
	import Footer from '$lib/components/layout/Footer.svelte';
	import TopBar from '$lib/components/layout/TopBar.svelte';
	import { dataset } from '$lib/stores/dataset.svelte';
	import { initLanguage, language } from '$lib/stores/language.svelte';
	import { initTheme, theme } from '$lib/stores/theme.svelte';

	let { children } = $props();

	// Before any page renders, not on mount: a child's mount code runs before this layout's
	// onMount, so a page translating while loading would get the default language.
	initLanguage();

	// The layout owns the side effects; the stores stay effect-free.
	onMount(() => {
		initTheme();
		dataset.load();
	});

	// Theme effects run after initTheme, so this never clears the class the pre-paint script in
	// app.html already set.
	$effect(() => {
		document.documentElement.classList.toggle('dark', theme.current === 'dark');
	});

	$effect(() => {
		document.documentElement.lang = language.current;
	});
</script>

<div class="flex min-h-screen flex-col">
	<TopBar />
	<div class="flex-1">
		{@render children()}
	</div>
	<Footer />
</div>
