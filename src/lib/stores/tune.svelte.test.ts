import { describe, expect, it } from 'vitest';
import { tune } from './tune.svelte';

describe('tune', () => {
	it('opens, toggles shut and closes', () => {
		expect(tune.open).toBe(false);
		tune.toggle();
		expect(tune.open).toBe(true);
		tune.toggle();
		expect(tune.open).toBe(false);
		tune.toggle();
		tune.close();
		expect(tune.open).toBe(false);
	});
});
