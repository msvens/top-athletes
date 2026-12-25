<script lang="ts">
	/** The signed-in visitor's reports and their status, sign out, and deleting the account. */
	import { goto, invalidateAll } from '$app/navigation';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import { Button, Link, Notice } from '@msvens/mellow-ui';
	import { localeOf } from '$lib/i18n';
	import { dataset } from '$lib/stores/dataset.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { session } from '$lib/stores/session.svelte';
	import { format, getTranslation } from '$lib/translations';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang));
	const date = $derived(new Intl.DateTimeFormat(localeOf(lang), { dateStyle: 'medium' }));
	const nameOf = (slug: string) =>
		dataset.data?.athletes.find((a) => a.slug === slug)?.name ?? slug;

	let confirming = $state(false);
	let deleted = $state(false);
	let problem = $state<string | null>(null);

	async function signOut() {
		await session.signOut();
		goto('/');
	}

	async function withdraw(slug: string) {
		await fetch(`/api/votes/${slug}`, {
			method: 'DELETE',
			headers: { accept: 'application/json' }
		}).catch(() => null);
		await invalidateAll();
	}

	async function deleteAccount() {
		problem = null;
		const res = await fetch('/api/account', {
			method: 'DELETE',
			headers: { accept: 'application/json' }
		}).catch(() => null);
		if (!res?.ok) {
			problem = t.account.failed;
			return;
		}
		await session.forget();
		deleted = true;
	}
</script>

<PageHead title={t.account.title} noindex />

<main class="mx-auto max-w-2xl px-4 py-8">
	<h1 class="text-2xl font-bold tracking-tight sm:text-3xl">{t.account.title}</h1>

	{#if deleted}
		<p class="mt-4" role="status">{t.account.deleted}</p>
	{:else}
		<p class="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
			{format(t.account.signedInAs, { email: data.email })}
		</p>
		<p class="mt-4 flex flex-wrap gap-3">
			<Button href="/feedback" variant="outlined" compact>{t.footer.feedback}</Button>
			{#if data.isAdmin}
				<Button href="/admin" variant="outlined" compact>{t.account.admin}</Button>
			{/if}
			<Button variant="outlined" compact onclick={signOut}>{t.account.signOut}</Button>
		</p>

		<h2 class="mt-8 font-semibold">{t.account.votes}</h2>
		{#if data.votes.length === 0}
			<p class="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{t.account.noVotes}</p>
		{:else}
			<ul class="mt-3 space-y-4">
				{#each data.votes as v (v.athleteSlug)}
					<li class="border-l-2 border-line pl-3 text-sm">
						<p class="text-neutral-500 dark:text-neutral-400">
							{date.format(new Date(v.updatedAt))} ·
							<Link href="/ranking/{v.athleteSlug}" color="inherit" underline="always">
								{nameOf(v.athleteSlug)}
							</Link>
							· <span class="font-medium">{t.talk.vote[v.direction]}</span>
							·
							<Link color="inherit" underline="always" onclick={() => withdraw(v.athleteSlug)}>
								{t.talk.withdraw}
							</Link>
						</p>
						<p class="mt-1 whitespace-pre-line">{v.reason}</p>
					</li>
				{/each}
			</ul>
		{/if}

		<h2 class="mt-8 font-semibold">{t.account.mine}</h2>
		{#if data.feedback.length === 0}
			<p class="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{t.account.none}</p>
		{:else}
			<ul class="mt-3 space-y-4">
				{#each data.feedback as f (f.id)}
					<li class="border-l-2 border-line pl-3 text-sm">
						<p class="text-neutral-500 dark:text-neutral-400">
							{date.format(new Date(f.createdAt))} · {t.feedback.kinds[f.kind]}
							{#if f.athleteSlug}
								· <Link href="/ranking/{f.athleteSlug}" color="inherit" underline="always">
									{format(t.account.about, { name: nameOf(f.athleteSlug) })}
								</Link>
							{/if}
							{#if f.section}· {t.sections[f.section]}{/if}
							· <span class="font-medium">{t.account.status[f.status]}</span>
						</p>
						<p class="mt-1 whitespace-pre-line">{f.body}</p>
						{#if f.note}
							<p class="mt-1 text-neutral-600 italic dark:text-neutral-400">{f.note}</p>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}

		<section class="mt-10 border-t border-line pt-6">
			<h2 class="font-semibold">{t.account.deleteHeading}</h2>
			<p class="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{t.account.deleteText}</p>
			{#if confirming}
				<p class="mt-3 text-sm font-medium">{t.account.deleteConfirm}</p>
				<p class="mt-3 flex gap-3">
					<Button color="error" compact onclick={deleteAccount}>{t.account.deleteYes}</Button>
					<Button variant="outlined" compact onclick={() => (confirming = false)}>
						{t.account.cancel}
					</Button>
				</p>
			{:else}
				<Button
					color="error"
					variant="outlined"
					compact
					class="mt-3"
					onclick={() => (confirming = true)}
				>
					{t.account.delete}
				</Button>
			{/if}
			{#if problem}
				<Notice tone="error" variant="line" align="start" live class="mt-3">{problem}</Notice>
			{/if}
		</section>
	{/if}
</main>
