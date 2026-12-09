<script lang="ts">
	/**
	 * The site bar. Ported from msvens/chess (`layout/Navbar.svelte`), without dropdowns, logos
	 * or mobile-pinned items, which this site doesn't use.
	 *
	 * Desktop uses a 1fr/4fr/1fr grid rather than flex+space-between, so the centre
	 * group is centred against the viewport and does not drift when the brand or the
	 * right-hand items change width. Mobile is a plain flex row plus a drawer.
	 *
	 * It is `fixed`, hence PageSpacing: content would otherwise start underneath it.
	 */
	import { AdjustmentsHorizontal, Bars3, Icon } from 'svelte-hero-icons';
	import IconButton from '$lib/components/ui/IconButton.svelte';
	import Link from '$lib/components/ui/Link.svelte';
	import Flag from '$lib/components/Flag.svelte';
	import NavItemLink from './NavItem.svelte';
	import NavbarMobileMenu from './NavbarMobileMenu.svelte';
	import type { NavBrand, NavDisplay, NavIconAction, NavLinkItem } from './navTypes';

	interface NavbarProps {
		brand: NavBrand;
		display?: NavDisplay;
		showBorder?: boolean;
		centerItems?: NavLinkItem[];
		/** Icon buttons on the right (theme, language); in the phone row too. */
		actions?: NavIconAction[];
		/**
		 * The Tune item: opens the ranking's dials. `name` is the current preset (or Custom), so
		 * every page shows which ranking it follows. Always in the bar, on phones too, never in
		 * the menu.
		 */
		tune?: { label: string; name: string | null; open: boolean; onToggle: () => void };
		/** Accessible names for the hamburger and the drawer's scrim. */
		menuLabel: string;
		closeMenuLabel: string;
	}

	let {
		brand,
		display = 'text',
		showBorder = true,
		centerItems = [],
		actions = [],
		tune,
		menuLabel,
		closeMenuLabel
	}: NavbarProps = $props();

	let menuOpen = $state(false);

	const brandClass =
		'flex items-center gap-2 text-base font-light leading-tight tracking-widest uppercase text-neutral-900 dark:text-neutral-200';
</script>

{#snippet actionButton(action: NavIconAction, size: 'small' | 'medium')}
	<IconButton
		icon={action.icon}
		title={action.label}
		onclick={action.onClick}
		{size}
		tooltipPlacement="bottom"
	>
		{#if action.flag}
			<Flag code={action.flag} name={action.label} />
		{/if}
	</IconButton>
{/snippet}

{#snippet tuneItem(phone: boolean)}
	{#if tune}
		<button
			type="button"
			onclick={tune.onToggle}
			aria-expanded={tune.open}
			aria-controls="tune-panel"
			title={tune.name ? `${tune.label}: ${tune.name}` : tune.label}
			aria-label={tune.name ? `${tune.label}: ${tune.name}` : tune.label}
			class="inline-flex h-10 items-center gap-1.5 rounded px-2 text-sm transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800 {tune.open
				? 'text-neutral-900 dark:text-neutral-100'
				: 'text-neutral-600 dark:text-neutral-400'}"
		>
			<Icon src={AdjustmentsHorizontal} class="size-5 shrink-0" aria-hidden="true" />
			<!-- The icon says Tune; the label is the ranking itself, on one line (truncated on phones). -->
			<span class="whitespace-nowrap {phone ? 'max-w-[6rem] truncate' : ''}">
				{tune.name ?? tune.label}
			</span>
		</button>
	{/if}
{/snippet}

{#snippet brandMark()}
	<!-- The wordmark is two block spans, which the accessible-name algorithm
	     concatenates without a separator ("msvenschess"). An explicit label keeps
	     the visual stack and still reads correctly. -->
	<Link
		href={brand.href}
		color="inherit"
		underline="never"
		class={brandClass}
		ariaLabel={brand.lines.join(' ')}
	>
		<div>
			{#each brand.lines as line (line)}
				<span class="block">{line}</span>
			{/each}
		</div>
	</Link>
{/snippet}

<nav
	class="fixed top-0 right-0 left-0 z-50 bg-white dark:bg-neutral-950 {showBorder
		? 'border-b border-neutral-200 shadow-sm dark:border-neutral-700'
		: ''}"
>
	<div class="mx-auto max-w-full px-1 py-2">
		<!-- Desktop -->
		<div class="hidden h-12 grid-cols-[1fr_4fr_1fr] items-center md:grid">
			<div class="flex items-center">{@render brandMark()}</div>

			<div class="flex items-center justify-center gap-1">
				{#each centerItems as item (item.id)}
					<NavItemLink {item} {display} />
				{/each}
			</div>

			<div class="flex items-center justify-end gap-1">
				{@render tuneItem(false)}
				{#each actions as action (action.id)}
					{@render actionButton(action, 'small')}
				{/each}
			</div>
		</div>

		<!-- Mobile -->
		<div class="flex h-12 items-center justify-between md:hidden">
			<div class="flex items-center">{@render brandMark()}</div>

			<div class="flex min-w-0 items-center gap-1">
				{@render tuneItem(true)}
				{#each actions as action (action.id)}
					{@render actionButton(action, 'medium')}
				{/each}
				<button
					onclick={() => (menuOpen = !menuOpen)}
					aria-expanded={menuOpen}
					class="inline-flex h-10 w-10 items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
				>
					<Icon src={Bars3} class="h-6 w-6" aria-hidden="true" />
					<span class="sr-only">{menuLabel}</span>
				</button>
			</div>
		</div>
	</div>

	<NavbarMobileMenu
		open={menuOpen}
		onClose={() => (menuOpen = false)}
		items={centerItems}
		closeLabel={closeMenuLabel}
	/>
</nav>
