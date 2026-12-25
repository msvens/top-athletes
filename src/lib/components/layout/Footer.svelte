<script lang="ts">
	/** Site footer: mellow-ui's `Footer` with the translated links. Photo credits live on About. */
	import { Footer } from '@msvens/mellow-ui';
	import { language } from '$lib/stores/language.svelte';
	import { getTranslation } from '$lib/translations';

	const t = $derived(getTranslation(language.current).footer);
	const links = $derived([
		{ href: '/about', label: t.about },
		{ href: '/method', label: t.method },
		{ href: '/feedback', label: t.feedback },
		{ href: '/privacy', label: t.privacy },
		{ href: 'https://github.com/msvens/top-athletes', label: t.github }
	]);
</script>

<Footer {links} />
