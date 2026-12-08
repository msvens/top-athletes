import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { language } from '$lib/stores/language.svelte';
import { DEFAULT_SETTINGS } from '$lib/model/settings';
import { DEFAULT_FILTERS } from '$lib/ranking/types';
import RankingControls from './RankingControls.svelte';

const props = () => ({
	settings: structuredClone(DEFAULT_SETTINGS),
	filters: { ...DEFAULT_FILTERS }
});

describe('RankingControls', () => {
	beforeEach(() => language.set('en'));

	it('disables reset while the ranking is the default', () => {
		render(RankingControls, { ...props(), customised: false, onreset: vi.fn() });
		expect(screen.getByRole('button', { name: 'Restore default settings' })).toBeDisabled();
	});

	it('resets a customised ranking', async () => {
		const onreset = vi.fn();
		render(RankingControls, { ...props(), customised: true, onreset });
		await userEvent.click(screen.getByRole('button', { name: 'Restore default settings' }));
		expect(onreset).toHaveBeenCalledOnce();
	});
});

describe('RankingControls levers', () => {
	beforeEach(() => language.set('en'));

	function setup() {
		const state = $state({ ...props(), customised: true, onreset: vi.fn() });
		render(RankingControls, { props: state });
		return state;
	}

	it('switches a weight off and back on to its previous value', async () => {
		const state = setup();
		state.settings.weights.P = 40;
		const pool = screen.getByRole('checkbox', { name: 'Player pool' });
		await userEvent.click(pool);
		expect(state.settings.weights.P).toBe(0);
		await userEvent.click(pool);
		expect(state.settings.weights.P).toBe(40);
	});

	it('runs peak to longevity from left to right and shows the split', () => {
		setup();
		const slider = screen.getByRole('slider', { name: /peak or longevity/i });
		// 75% peak sits a quarter of the way from the left (Peak) end.
		expect((slider as HTMLInputElement).value).toBe('25');
		expect(screen.getByText('75% peak · 25% longevity')).toBeInTheDocument();
	});

	it('marks the era correction as having no effect while money is off', () => {
		setup();
		expect(screen.getAllByText('No effect at these settings.').length).toBeGreaterThan(0);
	});

	it('applies a preset and highlights it', async () => {
		const state = setup();
		// The desktop buttons carry aria-pressed; the phone dropdown is the other element.
		const chip = () =>
			screen.getAllByRole('button', { name: 'Icons' }).find((b) => b.hasAttribute('aria-pressed'))!;
		await userEvent.click(chip());
		expect(state.settings.weights.C).toBe(50);
		expect(chip()).toHaveAttribute('aria-pressed', 'true');
	});
});

describe('RankingControls presets dropdown (phones)', () => {
	beforeEach(() => language.set('en'));

	it('shows the matching preset, or Custom, and applies a choice', async () => {
		const state = $state({ ...props(), customised: false, onreset: vi.fn() });
		render(RankingControls, { props: state });
		// The dropdown trigger (aria-haspopup) names the active preset.
		const trigger = (name: string) =>
			screen.getAllByRole('button', { name }).find((b) => b.hasAttribute('aria-haspopup'));
		await userEvent.click(trigger('Default')!);
		await userEvent.click(screen.getByRole('option', { name: /Pure dominance/ }));
		expect(state.settings.weights).toEqual({ D: 100, P: 0, B: 0, E: 0, C: 0 });
		state.settings.weights.C = 10;
		await new Promise((r) => setTimeout(r));
		expect(trigger('Custom')).toBeTruthy();
	});
});
