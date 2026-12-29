<script lang="ts">
	/** The owner's moderation pages. hooks.server.ts and every load/action check the admin. */
	import { page } from '$app/state';
	import { Tabs } from '@msvens/mellow-ui';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { getTranslation } from '$lib/translations';

	let { children } = $props();
	const t = $derived(getTranslation(language.current).admin);

	const tabs = $derived([
		{ value: '/admin/feedback', href: '/admin/feedback', label: t.feedback },
		{ value: '/admin/votes', href: '/admin/votes', label: t.votes },
		{ value: '/admin/users', href: '/admin/users', label: t.users },
		{ value: '/admin/mail', href: '/admin/mail', label: t.mail }
	]);
</script>

<PageHead title={t.title} noindex />

<main class="mx-auto max-w-5xl px-4 py-8">
	<h1 class="text-2xl font-bold tracking-tight sm:text-3xl">{t.title}</h1>
	<Tabs label={t.title} items={tabs} value={page.url.pathname} class="mt-4" />
	{@render children()}
</main>
