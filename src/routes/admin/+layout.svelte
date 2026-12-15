<script lang="ts">
	/** The owner's moderation pages. hooks.server.ts and every load/action check the admin. */
	import { page } from '$app/state';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { getTranslation } from '$lib/translations';

	let { children } = $props();
	const t = $derived(getTranslation(language.current).admin);

	const tabs = $derived([
		{ href: '/admin/feedback', label: t.feedback },
		{ href: '/admin/votes', label: t.votes },
		{ href: '/admin/users', label: t.users },
		{ href: '/admin/mail', label: t.mail }
	]);
</script>

<PageHead title={t.title} noindex />

<main class="mx-auto max-w-5xl px-4 py-8">
	<h1 class="text-2xl font-bold tracking-tight sm:text-3xl">{t.title}</h1>
	<nav class="mt-4 flex gap-4 border-b border-neutral-200 text-sm dark:border-neutral-800">
		{#each tabs as tab (tab.href)}
			<a
				href={tab.href}
				class={page.url.pathname === tab.href
					? '-mb-px border-b-2 border-neutral-900 pb-2 font-medium dark:border-neutral-100'
					: 'pb-2 text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100'}
			>
				{tab.label}
			</a>
		{/each}
	</nav>
	{@render children()}
</main>
