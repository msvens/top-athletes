<script lang="ts">
	/** The Gmail account sign-in codes are sent from: connect, reconnect, test, disconnect. */
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import { Button, Notice } from '@msvens/mellow-ui';
	import { localeOf } from '$lib/i18n';
	import { language } from '$lib/stores/language.svelte';
	import { format, getTranslation } from '$lib/translations';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang).admin);
	const date = $derived(new Intl.DateTimeFormat(localeOf(lang), { dateStyle: 'medium' }));

	// Set by /admin/gmail/callback for one visit.
	const outcome = $derived.by(() => {
		const problem = page.url.searchParams.get('problem');
		if (problem === 'denied' || problem === 'state' || problem === 'failed')
			return { error: t.problems[problem] };
		return page.url.searchParams.has('connected') ? { ok: t.connected } : null;
	});
</script>

<section class="mt-6 max-w-2xl space-y-4 text-sm">
	<p class="text-neutral-600 dark:text-neutral-400">{t.mailIntro}</p>

	{#if outcome?.error}
		<Notice tone="error" variant="line" align="start">{outcome.error}</Notice>
	{:else if outcome?.ok}
		<p role="status">{outcome.ok}</p>
	{/if}

	{#if data.sender}
		<p class="font-medium">
			{format(t.connectedAs, {
				email: data.sender.email,
				date: date.format(new Date(data.sender.connectedAt))
			})}
		</p>
		<div class="flex flex-wrap gap-2">
			<form method="POST" action="?/test" use:enhance>
				<Button type="submit" variant="outlined" compact>{t.test}</Button>
			</form>
			<!-- A plain link: the connect route answers with a redirect to Google. -->
			<Button href="/admin/gmail/connect" data-sveltekit-reload variant="outlined" compact>
				{t.reconnect}
			</Button>
			<form method="POST" action="?/disconnect" use:enhance>
				<Button type="submit" color="error" variant="outlined" compact>{t.disconnect}</Button>
			</form>
		</div>
	{:else}
		<p class="font-medium">{t.notConnected}</p>
		<Button href="/admin/gmail/connect" data-sveltekit-reload color="primary" compact>
			{t.connect}
		</Button>
	{/if}

	{#if form && 'error' in form && form.error}
		<Notice tone="error" variant="line" align="start" live>{form.error}</Notice>
	{:else if form && 'sent' in form && form.sent}
		<p role="status">{format(t.testSent, { email: form.sent })}</p>
	{/if}
</section>
