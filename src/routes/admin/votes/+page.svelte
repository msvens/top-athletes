<script lang="ts">
	/** Every athlete with votes (exact totals), most recently active first; open one for the reasons. */
	import { enhance } from '$app/forms';
	import { Button, Notice, TextField } from '@msvens/mellow-ui';
	import { localeOf } from '$lib/i18n';
	import { talkLabel } from '$lib/model/feedback';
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

	let open = $state<string | null>(null);
</script>

{#if form?.error}
	<Notice tone="error" variant="line" align="start" live class="mt-3">{form.error}</Notice>
{/if}

{#if data.summary.length === 0}
	<p class="mt-6 text-sm text-neutral-600 dark:text-neutral-400">{t.admin.noVotes}</p>
{:else}
	<ul class="mt-6 space-y-3 text-sm">
		{#each data.summary as s (s.athleteSlug)}
			{@const label = talkLabel(s.counted)}
			<li>
				<button
					type="button"
					class="flex w-full flex-wrap items-baseline gap-x-3 text-left hover:underline"
					aria-expanded={open === s.athleteSlug}
					onclick={() => (open = open === s.athleteSlug ? null : s.athleteSlug)}
				>
					<span class="font-medium">{nameOf(s.athleteSlug)}</span>
					<span class="tabular-nums">▲ {s.higher} · ▼ {s.lower}</span>
					{#if label}<span class="text-neutral-500">{t.talk.labels[label]}</span>{/if}
					{#if s.hidden}<span class="text-neutral-500">({s.hidden} {t.admin.hidden})</span>{/if}
				</button>
				{#if open === s.athleteSlug}
					<ul class="mt-2 space-y-4 border-l-2 border-line pl-3">
						{#each data.votes[s.athleteSlug] ?? [] as v (v.id)}
							<li class={v.hidden ? 'opacity-50' : ''}>
								<p class="text-neutral-500 dark:text-neutral-400">
									{date.format(new Date(v.updatedAt))} · {t.talk.vote[v.direction]} ·
									{v.userName
										? format(t.admin.by, { name: v.userName, email: v.userEmail })
										: v.userEmail}
									{#if v.userBanned}<span class="text-red-700 dark:text-red-400">
											({t.admin.banned})
										</span>{/if}
									{#if v.hidden}({t.admin.hidden}){/if}
								</p>
								<p class="mt-1 whitespace-pre-line">{v.reason}</p>
								<div class="mt-2 flex flex-wrap items-center gap-2">
									<form method="POST" action="?/hide" use:enhance>
										<input type="hidden" name="id" value={v.id} />
										<input type="hidden" name="hidden" value={v.hidden ? 'false' : 'true'} />
										<Button type="submit" variant="outlined" compact>
											{v.hidden ? t.admin.unhide : t.admin.hide}
										</Button>
									</form>
									<form method="POST" action="?/delete" use:enhance>
										<input type="hidden" name="id" value={v.id} />
										<Button type="submit" color="error" variant="outlined" compact>
											{t.admin.delete}
										</Button>
									</form>
									{#if !v.userBanned}
										<form method="POST" action="?/ban" use:enhance class="flex items-center gap-2">
											<input type="hidden" name="userId" value={v.userId} />
											<TextField
												name="reason"
												compact
												class="w-40"
												placeholder={t.admin.banReason}
												aria-label={t.admin.banReason}
											/>
											<Button type="submit" color="error" variant="outlined" compact>
												{t.admin.ban}
											</Button>
										</form>
									{/if}
								</div>
							</li>
						{/each}
					</ul>
				{/if}
			</li>
		{/each}
	</ul>
{/if}
