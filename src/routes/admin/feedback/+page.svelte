<script lang="ts">
	/** Every report, newest first, with the moderation actions. Filters are page state. */
	import { enhance } from '$app/forms';
	import { button, dangerButton, errorText, inlineInput } from '$lib/components/ui/formStyles';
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
	<select class={inlineInput} bind:value={status}>
		<option value="open">{t.admin.allOpen}</option>
		{#each FEEDBACK_STATUSES as s (s)}
			<option value={s}>{t.account.status[s]}</option>
		{/each}
	</select>
	<select class={inlineInput} bind:value={kind}>
		<option value="all">{t.admin.allKinds}</option>
		{#each FEEDBACK_KINDS as k (k)}
			<option value={k}>{t.feedback.kinds[k]}</option>
		{/each}
	</select>
	<label class="flex items-center gap-2">
		<input type="checkbox" bind:checked={includeBanned} />
		{t.admin.includeBanned}
	</label>
</div>

{#if form?.error}
	<p class="{errorText} mt-3" role="alert">{form.error}</p>
{/if}

{#if shown.length === 0}
	<p class="mt-6 text-sm text-neutral-600 dark:text-neutral-400">{t.admin.none}</p>
{:else}
	<ul class="mt-6 space-y-6">
		{#each shown as f (f.id)}
			<li class="border-l-2 border-neutral-300 pl-3 text-sm dark:border-neutral-700">
				<p class="text-neutral-500 dark:text-neutral-400">
					#{f.id} · {date.format(new Date(f.createdAt))} · {t.feedback.kinds[f.kind]}
					{#if f.athleteSlug}
						· <a href="/ranking/{f.athleteSlug}" class="underline hover:no-underline">
							{nameOf(f.athleteSlug)}
						</a>
					{/if}
					{#if f.section}· {t.sections[f.section]}{/if}
					· {f.userName
						? format(t.admin.by, { name: f.userName, email: f.userEmail })
						: f.userEmail}
					{#if f.userBanned}<span class="text-red-700 dark:text-red-400">
							({t.admin.banned})
						</span>{/if}
				</p>
				<p class="mt-1 whitespace-pre-line">{f.body}</p>

				<form
					method="POST"
					action="?/status"
					use:enhance
					class="mt-2 flex flex-wrap items-center gap-2"
				>
					<input type="hidden" name="id" value={f.id} />
					<select name="status" class={inlineInput}>
						{#each FEEDBACK_STATUSES as s (s)}
							<option value={s} selected={s === f.status}>{t.account.status[s]}</option>
						{/each}
					</select>
					<input
						name="note"
						class="{inlineInput} w-64 max-w-full"
						placeholder={t.admin.note}
						value={f.note ?? ''}
					/>
					<button class={button}>{t.admin.save}</button>
				</form>

				<div class="mt-2 flex flex-wrap items-center gap-2">
					{#if f.status !== 'hidden'}
						<form method="POST" action="?/hide" use:enhance>
							<input type="hidden" name="id" value={f.id} />
							<button class={button}>{t.admin.hide}</button>
						</form>
					{/if}
					<form method="POST" action="?/delete" use:enhance>
						<input type="hidden" name="id" value={f.id} />
						<button class={dangerButton}>{t.admin.delete}</button>
					</form>
					{#if !f.userBanned}
						<form method="POST" action="?/ban" use:enhance class="flex items-center gap-2">
							<input type="hidden" name="userId" value={f.userId} />
							<input name="reason" class="{inlineInput} w-40" placeholder={t.admin.banReason} />
							<button class={dangerButton}>{t.admin.ban}</button>
						</form>
					{/if}
				</div>
			</li>
		{/each}
	</ul>
{/if}
