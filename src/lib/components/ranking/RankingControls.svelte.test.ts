import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '$lib/model/settings';
import { DEFAULT_FILTERS } from '$lib/ranking/types';
import RankingControls from './RankingControls.svelte';

const props = () => ({
	settings: structuredClone(DEFAULT_SETTINGS),
	filters: { ...DEFAULT_FILTERS },
	lang: 'en' as const
});

describe('RankingControls', () => {
	it('disables reset while the ranking is the default', () => {
		render(RankingControls, { ...props(), customised: false, onreset: vi.fn() });
		expect(screen.getByRole('button', { name: 'Reset to defaults' })).toBeDisabled();
	});

	it('resets a customised ranking', async () => {
		const onreset = vi.fn();
		render(RankingControls, { ...props(), customised: true, onreset });
		await userEvent.click(screen.getByRole('button', { name: 'Reset to defaults' }));
		expect(onreset).toHaveBeenCalledOnce();
	});
});
