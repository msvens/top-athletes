<script lang="ts">
	/** Every report, newest first, with the moderation actions. Filters are page state. */
	import { enhance } from '$app/forms';
	import { Button, Checkbox, Link, Notice, Select, TextField } from '@msvens/mellow-ui';
	import { localeOf } from '$lib/i18n';
	import {
		FEEDBACK_KINDS,
		FEEDBACK_STATUSES,
		type FeedbackKind,
		type FeedbackStatus
	} from '$lib/model/feedback';
	import { dataset } from '$lib/stores/dataset.svelte';
	import { language } from '$lib/stores/language.svelte';
	import { format, getTranslation } from '$lib/translations';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang));
	const date = $derived(
		new Intl.DateTimeFormat(localeOf(lang), { dateStyle: 'medium', timeStyle: 'short' })
	);
	const nameOf = (slug: string) =>
		dataset.data?.athletes.find((a) => a.slug === slug)?.name ?? slug;

	let status = $state<FeedbackStatus | 'open'>('open');
	let kind = $state<FeedbackKind | 'all'>('all');
	let includeBanned = $state(false);

	const shown = $derived(
		data.feedback.filter(
			(f) =>
				(status === 'open' ? f.status !== 'hidden' : f.status === status) &&
				(kind === 'all' || f.kind === kind) &&
				(includeBanned || !f.userBanned)
		)
	);
</script>

<div class="mt-4 flex flex-wrap items-center gap-3 text-sm">
	<Select
		options={[
			{ value: 'open', label: t.admin.allOpen },
			...FEEDBACK_STATUSES.map((s) => ({ value: s, label: t.account.status[s] }))
		]}
		bind:value={status}
		aria-label={t.admin.status}
		compact
		class="w-auto"
	/>
	<Select
		options={[
			{ value: 'all', label: t.admin.allKinds },
			...FEEDBACK_KINDS.map((k) => ({ value: k, label: t.feedback.kinds[k] }))
		]}
		bind:value={kind}
		aria-label={t.feedback.kind}
		compact
		class="w-auto"
	/>
	<Checkbox label={t.admin.includeBanned} bind:checked={includeBanned} />
</div>

{#if form?.error}
	<Notice tone="error" variant="line" align="start" live class="mt-3">{form.error}</Notice>
{/if}

{#if shown.length === 0}
	<p class="mt-6 text-sm text-neutral-600 dark:text-neutral-400">{t.admin.none}</p>
{:else}
	<ul class="mt-6 space-y-6">
		{#each shown as f (f.id)}
			<li class="border-l-2 border-line pl-3 text-sm">
				<p class="text-neutral-500 dark:text-neutral-400">
					#{f.id} · {date.format(new Date(f.createdAt))} · {t.feedback.kinds[f.kind]}
					{#if f.athleteSlug}
						· <Link href="/ranking/{f.athleteSlug}" color="inherit" underline="always">
							{nameOf(f.athleteSlug)}
						</Link>
					{/if}
					{#if f.section}· {t.sections[f.section]}{/if}
					· {f.userName
						? format(t.admin.by, { name: f.userName, email: f.userEmail })
						: f.userEmail}
					{#if f.userBanned}<span class="text-danger-text">
							({t.admin.banned})
						</span>{/if}
				</p>
				<p class="mt-1 whitespace-pre-line">{f.body}</p>

				<form
					method="POST"
					action="?/status"
					use:enhance={() =>
						// Keep the chosen status after saving: a reset would put the Select back to
						// the status the page opened with, and a later save would send that.
						async ({ update }) =>
							update({ reset: false })}
					class="mt-2 flex flex-wrap items-center gap-2"
				>
					<input type="hidden" name="id" value={f.id} />
					<Select
						name="status"
						options={FEEDBACK_STATUSES.map((s) => ({ value: s, label: t.account.status[s] }))}
						value={f.status}
						aria-label={t.admin.status}
						compact
						class="w-auto"
					/>
					<TextField
						name="note"
						compact
						class="w-64 max-w-full"
						placeholder={t.admin.note}
						aria-label={t.admin.note}
						value={f.note ?? ''}
					/>
					<Button type="submit" variant="outlined" compact>{t.admin.save}</Button>
				</form>

				<div class="mt-2 flex flex-wrap items-center gap-2">
					{#if f.status !== 'hidden'}
						<form method="POST" action="?/hide" use:enhance>
							<input type="hidden" name="id" value={f.id} />
							<Button type="submit" variant="outlined" compact>{t.admin.hide}</Button>
						</form>
					{/if}
					<form method="POST" action="?/delete" use:enhance>
						<input type="hidden" name="id" value={f.id} />
						<Button type="submit" color="error" variant="outlined" compact>{t.admin.delete}</Button>
					</form>
					{#if !f.userBanned}
						<form method="POST" action="?/ban" use:enhance class="flex items-center gap-2">
							<input type="hidden" name="userId" value={f.userId} />
							<TextField
								name="reason"
								compact
								class="w-40"
								placeholder={t.admin.banReason}
								aria-label={t.admin.banReason}
							/>
							<Button type="submit" color="error" variant="outlined" compact>{t.admin.ban}</Button>
						</form>
					{/if}
				</div>
			</li>
		{/each}
	</ul>
{/if}
