<script lang="ts">
	import Footer from '$lib/components/layout/Footer.svelte';
	import TopBar from '$lib/components/layout/TopBar.svelte';

	let { data, children } = $props();
</script>

<div class="flex min-h-screen flex-col">
	<TopBar lang={data.lang} />
	<div class="flex-1">
		{@render children()}
	</div>
	<Footer lang={data.lang} />
</div>
