<script lang="ts">
	import { onMount } from 'svelte';
	import './layout.css';
	import { initTheme, theme } from '$lib/stores/theme.svelte';

	let { children } = $props();

	// Effects run in creation order: adopt the stored/OS theme first, so the sync below never
	// clears the class the pre-paint script in app.html already set.
	onMount(initTheme);

	$effect(() => {
		document.documentElement.classList.toggle('dark', theme.current === 'dark');
	});
</script>

{@render children()}
