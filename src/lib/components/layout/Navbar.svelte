<script lang="ts">
	/**
	 * The site bar: mellow-ui's `Navbar` with the stacked brand, the Tune button and the theme,
	 * language and account buttons (as in msvens/chess). The links themselves are data, from
	 * `nav.ts`.
	 *
	 * The bar is fixed, so it stays put when the page bounces on macOS and iOS; it keeps its own
	 * space free below it, so the page needs no spacer.
	 */
	import { AdjustmentsHorizontal, Icon } from 'svelte-hero-icons';
	import { IconButton, Navbar, type NavLink } from '@msvens/mellow-ui';
	import Flag from '$lib/components/Flag.svelte';
	import type { NavBrand, NavIconAction } from './nav';

	interface NavbarProps {
		brand: NavBrand;
		/** e.g. `page.url.pathname`, for marking the current section. */
		currentPath: string;
		centerItems?: NavLink[];
		/** Icon buttons on the right (theme, language, account); in the phone row too. */
		actions?: NavIconAction[];
		/**
		 * The Tune item: opens the ranking's dials. `name` is the current preset (or Custom), so
		 * every page shows which ranking it follows. Always in the bar, on phones too, never in
		 * the menu.
		 */
		tune?: { label: string; name: string | null; open: boolean; onToggle: () => void };
		/** Accessible name of the phone menu's button. */
		menuLabel: string;
	}

	let {
		brand,
		currentPath,
		centerItems = [],
		actions = [],
		tune,
		menuLabel
	}: NavbarProps = $props();
</script>

{#snippet brandMark()}
	<span class="text-base leading-tight font-light tracking-widest uppercase">
		{#each brand.lines as line (line)}
			<span class="block">{line}</span>
		{/each}
	</span>
{/snippet}

{#snippet tuneButton()}
	{#if tune}
		{@const name = tune.name ? `${tune.label}: ${tune.name}` : tune.label}
		<button
			type="button"
			onclick={tune.onToggle}
			aria-expanded={tune.open}
			aria-controls="tune-panel"
			title={name}
			aria-label={name}
			class={[
				'inline-flex h-10 items-center gap-1.5 rounded-button px-2 text-sm transition-colors hover:bg-surface-hover',
				tune.open ? 'text-fg' : 'text-fg-muted'
			]}
		>
			<Icon src={AdjustmentsHorizontal} class="size-5 shrink-0" aria-hidden="true" />
			<!-- The icon says Tune; the label is the ranking itself, on one line (truncated on phones). -->
			<span class="max-w-[6rem] truncate whitespace-nowrap md:max-w-none">
				{tune.name ?? tune.label}
			</span>
		</button>
	{/if}
{/snippet}

{#snippet actionButtons()}
	{#each actions as action (action.id)}
		<IconButton
			icon={action.icon}
			title={action.label}
			onclick={action.onClick}
			size="small"
			tooltipPlacement="bottom"
			class="max-md:size-10"
		>
			{#if action.flag}
				<Flag code={action.flag} name={action.label} />
			{/if}
		</IconButton>
	{/each}
{/snippet}

<!-- The two stacked lines would otherwise be read as one word ("topathletes"). -->
<Navbar
	href={brand.href}
	brand={brandMark}
	brandLabel={brand.lines.join(' ')}
	{currentPath}
	items={centerItems}
	leadingActions={tuneButton}
	actions={actionButtons}
	{menuLabel}
	position="fixed"
/>
