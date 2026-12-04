import { describe, expect, it } from 'vitest';
import { buildSettings, subscriptionEnv } from './claude';

describe('buildSettings', () => {
	const s = buildSettings('/repo', '/home/u');

	it('allows each data script with and without pnpm -s, and nothing else in the shell', () => {
		const bash = s.permissions.allow.filter((r) => r.startsWith('Bash('));
		expect(bash).toContain('Bash(pnpm data:wikidata *)');
		expect(bash).toContain('Bash(pnpm -s data:wikidata *)');
		expect(bash).toContain('Bash(pnpm -s data:check *)');
		expect(bash.every((r) => /^Bash\(pnpm (-s )?data:/.test(r))).toBe(true);
	});

	it('limits edits to data/ and research/, and protects its own settings and secrets', () => {
		const edits = s.permissions.allow.filter((r) => /^(Edit|Write)\(/.test(r));
		expect(edits.every((r) => r.includes('//repo/data/') || r.includes('//repo/research/'))).toBe(
			true
		);
		expect(s.permissions.deny).toContain('Edit(//repo/research/agent-settings.json)');
		expect(s.permissions.deny).toContain('Read(//home/u/.ssh/**)');
	});
});

describe('subscriptionEnv', () => {
	it('drops every ANTHROPIC_* variable so the run uses the subscription', () => {
		expect(
			subscriptionEnv({ ANTHROPIC_API_KEY: 'k', ANTHROPIC_BASE_URL: 'u', PATH: '/bin' })
		).toEqual({
			PATH: '/bin'
		});
	});
});
