/**
 * Runs one pipeline skill headless with Claude Code: `claude -p "/top-athletes:<skill> <args>"`,
 * the same way msvens/mreviewer runs its agent.
 *
 * - **Subscription, not API.** An API key beats the subscription in `-p` mode, so `ANTHROPIC_*`
 *   is stripped from the child's environment, and a run whose init event still reports an API key
 *   is stopped (fail closed).
 * - **Isolated.** `--restricted` ignores user/project/local settings and every CLAUDE.md; the run
 *   sees only the skills in agent/ (loaded as a plugin) and the settings file built here.
 * - **Unattended.** `dontAsk`: anything not in the allow list is denied without asking. Web pages
 *   are untrusted input, so the agent can only edit data/ and research/ and run `pnpm data:*`.
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';

/** The data scripts a pipeline run may call. */
export const DATA_SCRIPTS = [
	'data:wikidata *',
	'data:check *',
	'data:validate',
	'data:validate *',
	'data:rank *'
];

/** Built-in tools the run gets at all (`--restricted` removes the rest). */
export const PIPELINE_TOOLS = [
	'Read',
	'Glob',
	'Grep',
	'WebSearch',
	'WebFetch',
	'Bash',
	'Write',
	'Edit'
];

const SECRET_PATHS = [
	'.ssh',
	'.aws',
	'.gnupg',
	'.config/gh',
	'.claude',
	'.netrc',
	'.npmrc',
	'.zshrc',
	'.zprofile',
	'.zshenv',
	'.bashrc',
	'.bash_profile',
	'.profile',
	'Library/Keychains'
];

/** The run's entire configuration (`--restricted` ignores every other settings file). */
export function buildSettings(root: string, home = homedir()) {
	// Permission rules use "//" for absolute paths.
	const abs = (p: string) => `/${p}`;
	const secrets = SECRET_PATHS.map((p) => join(home, p));
	return {
		autoMemoryEnabled: false,
		permissions: {
			defaultMode: 'dontAsk',
			allow: [
				'Read',
				'Glob',
				'Grep',
				'WebSearch',
				'WebFetch',
				// One rule per script, with and without pnpm's -s flag (agents use both). The legacy
				// `Bash(pnpm data:*)` form is a word-prefix match and never matched `pnpm data:wikidata …`.
				...DATA_SCRIPTS.flatMap((cmd) => [`Bash(pnpm ${cmd})`, `Bash(pnpm -s ${cmd})`]),
				`Edit(${abs(root)}/data/**)`,
				`Write(${abs(root)}/data/**)`,
				`Edit(${abs(root)}/research/**)`,
				`Write(${abs(root)}/research/**)`
			],
			deny: [
				`Edit(${abs(root)}/research/agent-settings.json)`,
				`Write(${abs(root)}/research/agent-settings.json)`,
				...secrets.flatMap((p) => [`Read(${abs(p)})`, `Read(${abs(p)}/**)`]),
				`Read(${abs(root)}/.env*)`
			]
		}
	};
}

/** The environment without anything that would make Claude Code bill an API key. */
export function subscriptionEnv(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
	return Object.fromEntries(Object.entries(env).filter(([k]) => !k.startsWith('ANTHROPIC_')));
}

export interface RunOptions {
	root: string;
	maxTurns: number;
	model?: string;
	timeoutMs?: number;
}

export interface RunResult {
	ok: boolean;
	/** The final message (the skill's result line is its last line). */
	text: string;
	/** Notional cost as reported by Claude Code; on the subscription nothing is billed per call. */
	costUsd: number;
	turns: number;
	permissionDenials: number;
	/** What was denied (tool + input summary), to spot gaps in the allow list. */
	denied: string[];
	error?: string;
	/** The run ended without a result (killed, timed out, crashed): say nothing about the items. */
	aborted?: boolean;
	/** The model the run used, from its init event (runs without --model use the account default). */
	model?: string;
}

export type SkillRunner = (skill: string, args: string, opts: RunOptions) => Promise<RunResult>;

export const runSkill: SkillRunner = (skill, args, opts) => {
	const settingsPath = join(opts.root, 'research', 'agent-settings.json');
	writeFileSync(settingsPath, `${JSON.stringify(buildSettings(opts.root), null, '\t')}\n`);

	const argv = [
		'-p',
		`/top-athletes:${skill} ${args}`,
		'--restricted',
		'--strict-mcp-config',
		'--tools',
		PIPELINE_TOOLS.join(','),
		'--plugin-dir',
		join(opts.root, 'agent'),
		'--settings',
		settingsPath,
		'--permission-mode',
		'dontAsk',
		'--no-session-persistence',
		'--output-format',
		'stream-json',
		'--verbose',
		'--max-turns',
		String(opts.maxTurns),
		...(opts.model ? ['--model', opts.model] : [])
	];

	return new Promise((resolve) => {
		const child = spawn('claude', argv, {
			cwd: opts.root,
			env: subscriptionEnv(process.env),
			stdio: ['ignore', 'pipe', 'pipe']
		});
		let stderr = '';
		let refusedApiKey = false;
		let limited: string | undefined;
		let result: Omit<RunResult, 'error'> | undefined;
		let model: string | undefined;
		let resultError: string | undefined;

		child.stderr.setEncoding('utf8').on('data', (d: string) => (stderr += d));
		createInterface({ input: child.stdout }).on('line', (line) => {
			let event: Record<string, unknown>;
			try {
				event = JSON.parse(line);
			} catch {
				return;
			}
			if (event.type === 'system' && event.subtype === 'init' && typeof event.model === 'string')
				model = event.model;
			if (event.type === 'system' && event.subtype === 'init' && event.apiKeySource !== 'none') {
				refusedApiKey = true;
				child.kill('SIGTERM');
			}
			const limit = event.rate_limit_info as { status?: string; resetsAt?: number } | undefined;
			if (event.type === 'rate_limit_event' && limit?.status === 'rejected') {
				// Usage limit reached: waiting would only hang until the timeout.
				const resets = limit.resetsAt ? new Date(limit.resetsAt * 1000).toLocaleString() : '?';
				limited = `stopped: Claude usage limit reached (resets ${resets})`;
				child.kill('SIGTERM');
			}
			if (event.type === 'result') {
				result = {
					model,
					ok: !event.is_error,
					text: typeof event.result === 'string' ? event.result : '',
					costUsd: typeof event.total_cost_usd === 'number' ? event.total_cost_usd : 0,
					turns: typeof event.num_turns === 'number' ? event.num_turns : 0,
					permissionDenials: Array.isArray(event.permission_denials)
						? event.permission_denials.length
						: 0,
					denied: Array.isArray(event.permission_denials)
						? event.permission_denials.map(
								(d: { tool_name?: string; tool_input?: unknown }) =>
									`${d.tool_name}: ${JSON.stringify(d.tool_input).slice(0, 160)}`
							)
						: []
				};
				if (event.is_error) {
					resultError = Array.isArray(event.errors)
						? event.errors.join('; ')
						: String(event.subtype);
				}
			}
		});
		const timer = setTimeout(() => child.kill('SIGTERM'), opts.timeoutMs ?? 15 * 60_000);

		child.on('close', (code) => {
			clearTimeout(timer);
			if (refusedApiKey) {
				resolve({
					ok: false,
					text: '',
					costUsd: 0,
					turns: 0,
					permissionDenials: 0,
					denied: [],
					error: 'stopped: the run would have used an API key instead of the Claude subscription'
				});
			} else if (limited) {
				resolve({
					ok: false,
					text: '',
					costUsd: 0,
					turns: 0,
					permissionDenials: 0,
					denied: [],
					error: limited,
					aborted: true
				});
			} else if (result) {
				resolve({ ...result, ...(resultError && { error: resultError }) });
			} else {
				resolve({
					ok: false,
					text: '',
					costUsd: 0,
					turns: 0,
					permissionDenials: 0,
					denied: [],
					error: `claude exited ${code} without a result: ${stderr.slice(0, 500)}`,
					aborted: true
				});
			}
		});
	});
};
