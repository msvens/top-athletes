<script lang="ts">
	/** The signed-in visitor's reports and their status, sign out, and deleting the account. */
	import { goto, invalidateAll } from '$app/navigation';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import { button, dangerButton, errorText } from '$lib/components/ui/formStyles';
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
			<a href="/feedback" class={button}>{t.footer.feedback}</a>
			{#if data.isAdmin}
				<a href="/admin" class={button}>{t.account.admin}</a>
			{/if}
			<button type="button" class={button} onclick={signOut}>{t.account.signOut}</button>
		</p>

		<h2 class="mt-8 font-semibold">{t.account.votes}</h2>
		{#if data.votes.length === 0}
			<p class="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{t.account.noVotes}</p>
		{:else}
			<ul class="mt-3 space-y-4">
				{#each data.votes as v (v.athleteSlug)}
					<li class="border-l-2 border-neutral-300 pl-3 text-sm dark:border-neutral-700">
						<p class="text-neutral-500 dark:text-neutral-400">
							{date.format(new Date(v.updatedAt))} ·
							<a href="/ranking/{v.athleteSlug}" class="underline hover:no-underline">
								{nameOf(v.athleteSlug)}
							</a>
							· <span class="font-medium">{t.talk.vote[v.direction]}</span>
							·
							<button
								type="button"
								class="underline hover:no-underline"
								onclick={() => withdraw(v.athleteSlug)}
							>
								{t.talk.withdraw}
							</button>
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
					<li class="border-l-2 border-neutral-300 pl-3 text-sm dark:border-neutral-700">
						<p class="text-neutral-500 dark:text-neutral-400">
							{date.format(new Date(f.createdAt))} · {t.feedback.kinds[f.kind]}
							{#if f.athleteSlug}
								· <a href="/ranking/{f.athleteSlug}" class="underline hover:no-underline">
									{format(t.account.about, { name: nameOf(f.athleteSlug) })}
								</a>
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

		<section class="mt-10 border-t border-neutral-200 pt-6 dark:border-neutral-800">
			<h2 class="font-semibold">{t.account.deleteHeading}</h2>
			<p class="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{t.account.deleteText}</p>
			{#if confirming}
				<p class="mt-3 text-sm font-medium">{t.account.deleteConfirm}</p>
				<p class="mt-3 flex gap-3">
					<button type="button" class={dangerButton} onclick={deleteAccount}>
						{t.account.deleteYes}
					</button>
					<button type="button" class={button} onclick={() => (confirming = false)}>
						{t.account.cancel}
					</button>
				</p>
			{:else}
				<button type="button" class="{dangerButton} mt-3" onclick={() => (confirming = true)}>
					{t.account.delete}
				</button>
			{/if}
			{#if problem}
				<p class="{errorText} mt-3" role="alert">{problem}</p>
			{/if}
		</section>
	{/if}
</main>
