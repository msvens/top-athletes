<script lang="ts">
	/** Every user with their number of reports: ban, unban, delete (with a confirmation step). */
	import { enhance } from '$app/forms';
	import { Button, Notice, TextField } from '@msvens/mellow-ui';
	import { localeOf } from '$lib/i18n';
	import { language } from '$lib/stores/language.svelte';
	import { format, getTranslation } from '$lib/translations';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const lang = $derived(language.current);
	const t = $derived(getTranslation(lang).admin);
	const date = $derived(new Intl.DateTimeFormat(localeOf(lang), { dateStyle: 'medium' }));

	let confirmDelete = $state<string | null>(null);
</script>

{#if form?.error}
	<Notice tone="error" variant="line" align="start" live class="mt-3">{form.error}</Notice>
{/if}

{#if data.users.length === 0}
	<p class="mt-6 text-sm text-neutral-600 dark:text-neutral-400">{t.none}</p>
{:else}
	<ul class="mt-6 space-y-5">
		{#each data.users as u (u.id)}
			<li class="border-l-2 border-line pl-3 text-sm">
				<p>
					{#if u.name}<span class="font-medium">{u.name}</span>{/if}
					<span class="text-neutral-500 dark:text-neutral-400">{u.email}</span>
					{#if u.banned}
						<span class="text-danger-text">
							· {t.banned}{u.banReason ? `: ${u.banReason}` : ''}
						</span>
					{/if}
				</p>
				<p class="text-neutral-500 dark:text-neutral-400">
					{t.joined}
					{date.format(new Date(u.createdAt))} · {t.reports}: {u.feedback}
				</p>
				<div class="mt-2 flex flex-wrap items-center gap-2">
					{#if u.banned}
						<form method="POST" action="?/unban" use:enhance>
							<input type="hidden" name="userId" value={u.id} />
							<Button type="submit" variant="outlined" compact>{t.unban}</Button>
						</form>
					{:else}
						<form method="POST" action="?/ban" use:enhance class="flex items-center gap-2">
							<input type="hidden" name="userId" value={u.id} />
							<TextField
								name="reason"
								compact
								class="w-40"
								placeholder={t.banReason}
								aria-label={t.banReason}
							/>
							<Button type="submit" color="error" variant="outlined" compact>{t.banUser}</Button>
						</form>
					{/if}
					{#if confirmDelete === u.id}
						<span>{format(t.confirmDeleteUser, { name: u.name || u.email })}</span>
						<form
							method="POST"
							action="?/delete"
							use:enhance={() =>
								async ({ update }) => {
									confirmDelete = null;
									await update();
								}}
						>
							<input type="hidden" name="userId" value={u.id} />
							<Button type="submit" color="error" variant="outlined" compact>{t.confirm}</Button>
						</form>
						<Button variant="outlined" compact onclick={() => (confirmDelete = null)}>
							{t.cancel}
						</Button>
					{:else}
						<Button color="error" variant="outlined" compact onclick={() => (confirmDelete = u.id)}>
							{t.deleteUser}
						</Button>
					{/if}
				</div>
			</li>
		{/each}
	</ul>
{/if}
