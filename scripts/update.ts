/**
 * `pnpm update-athletes`: the unattended research pipeline. One command, no human review:
 *
 *   find → score missing sports → research → verify → calibrate → translate → photos →
 *   validate → summary
 *
 * Research and verify work in English, five athletes per run; translate adds the Swedish,
 * twenty per run.
 *
 * Each step runs a skill from agent/ headless on the Claude subscription (scripts/lib/claude.ts).
 * All state lives in research/ (gitignored), saved after every result, so an interrupted run
 * continues where it stopped. The run never commits: the changes are left in the working tree.
 *
 * Options:
 *   --target <n>        dataset size to aim for (default 500)
 *   --limit <n>         at most n new athletes this run (default: all that are needed)
 *   --concurrency <n>   parallel skill runs (default 8)
 *   --recalibrate       calibrate every sport, not just those that gained athletes
 *   --sports <a,b>      limit --recalibrate and --rescore-longevity to these sport ids
 *   --write-stories     write the career story for every athlete without one (rubric "Career
 *                       story"; resumable: a missing story is the to-do list)
 *   --verify-stories    fact-check every story not yet verified, in a separate run (resumable)
 *   --only <a,b>        limit --write-stories and --verify-stories to these athlete slugs
 *   --expand-achievements  add achievements to every athlete with fewer than four (four to six,
 *                       from Wikipedia; resumable: the check is the to-do list)
 *   --rescore-longevity re-judge every athlete's longevity against the sport's normal elite career
 *                       (after the rubric change of 2026-12; resumable)
 *   --rewrite-texts     rewrite summaries (and field-depth rationales) that explain a rank through
 *                       the sport; the check in data:check is the to-do list
 *   --review-sports     source estimated nation counts and label every sport value sourced,
 *                       derived or estimate (resumable)
 *   --source-sports     research the values of every sport x gender again (after a rubric change)
 *   --recheck           send every athlete that fails data:check (incl. the Wikidata checks) back
 *                       to the verifier
 *   --refresh-active    also re-research active athletes not researched for six months
 *   --no-find           only work through what is already queued
 *   --model <m>         model for the skill runs (default: Claude Code's default)
 *   --translate-model <m>  model for the translate step (default: sonnet)
 *   --dry-run           print what would happen, run nothing
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { runSkill, type RunResult } from './lib/claude';
import { mergeReview, mergeSport } from './lib/sports';
import { Sport, Sports } from '../src/lib/model/schema';
import { coverage, coverageText } from './lib/coverage';
import { loadDataset } from './lib/data';
import { slugify } from '../src/lib/model/slug';
import {
	lintAgainstWikidata,
	lintAthlete,
	sportFactorWord,
	untranslated,
	untranslatedSport
} from './lib/lint';
import { peopleByIds } from './lib/wikidata';
import {
	afterResearch,
	batchResults,
	chunk,
	afterVerify,
	mergeCandidates,
	parseResult,
	refreshItems,
	sportsToScore,
	type Candidate,
	type QueueItem,
	type Rejection
} from './lib/pipeline';

const ROOT = join(import.meta.dirname, '..');
const DIR = join(ROOT, 'research');
const QUEUE = join(DIR, 'queue.json');
const REJECTED = join(DIR, 'rejected.json');
const CANDIDATES = join(DIR, 'candidates.json');
const LOG = join(DIR, 'log.jsonl');
const SPORT_FRAGMENTS = join(DIR, 'sports');
/** Sports already done by --review-sports; delete the file to review them all again. */
const REVIEWED = join(DIR, 'reviewed-sports.json');
/** sport:gender rows already done by --source-sports; delete the file to source everything again. */
const SOURCED = join(DIR, 'sourced-sports.json');
const RESCORED = join(DIR, 'rescored-longevity.json');
/** Slugs whose current story verify-story has checked; writing a story removes its slug. */
const VERIFIED_STORIES = join(DIR, 'verified-stories.json');

/** Turn limits per skill: research and verify browse a lot; calibration only reads files. */
const MAX_TURNS: Record<string, number> = {
	'find-athletes': 60,
	'score-sport': 60,
	'research-athlete': 120,
	'verify-athlete': 80,
	'calibrate-sport': 60,
	'expand-achievements': 120,
	'write-story': 120,
	'verify-story': 120,
	// One Edit per athlete, and athletics has 70+.
	'rescore-longevity': 200,
	'rewrite-summary': 60,
	'review-sport-values': 60,
	translate: 60
};

/**
 * Minutes before a run is stopped, where the default 15 is too short: a story run reads five
 * Wikipedia articles closely, and slows down a lot when many run in parallel.
 */
const TIMEOUT_MINUTES: Record<string, number> = { 'write-story': 45, 'verify-story': 45 };

/** Athletes per research/verify run: the rubric and anchors are read once per batch. */
const BATCH = 5;
/** Athletes per translate run: small enough that runs go in parallel (one batch of 20 took 4.5 min). */
const TRANSLATE_BATCH = 5;

const { values: opt } = parseArgs({
	options: {
		target: { type: 'string', default: '500' },
		limit: { type: 'string' },
		concurrency: { type: 'string', default: '8' },
		recalibrate: { type: 'boolean', default: false },
		'rescore-longevity': { type: 'boolean', default: false },
		'expand-achievements': { type: 'boolean', default: false },
		'write-stories': { type: 'boolean', default: false },
		'verify-stories': { type: 'boolean', default: false },
		only: { type: 'string' },
		sports: { type: 'string' },
		recheck: { type: 'boolean', default: false },
		'source-sports': { type: 'boolean', default: false },
		'rewrite-texts': { type: 'boolean', default: false },
		'review-sports': { type: 'boolean', default: false },
		'refresh-active': { type: 'boolean', default: false },
		'no-find': { type: 'boolean', default: false },
		model: { type: 'string' },
		'translate-model': { type: 'string', default: 'sonnet' },
		'dry-run': { type: 'boolean', default: false }
	}
});
const target = Number(opt.target);
const concurrency = Math.max(1, Number(opt.concurrency));
const dryRun = opt['dry-run'];

// ---- state ------------------------------------------------------------------------------

function readJson<T>(path: string, fallback: T): T {
	return existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as T) : fallback;
}

/** Write via a temp file and rename, so an interrupt never leaves half a file. */
function writeJson(path: string, value: unknown) {
	writeFileSync(`${path}.tmp`, `${JSON.stringify(value, null, '\t')}\n`);
	renameSync(`${path}.tmp`, path);
}

mkdirSync(DIR, { recursive: true });
let queue = readJson<QueueItem[]>(QUEUE, []);
const rejected = readJson<Rejection[]>(REJECTED, []);
const saveQueue = () => writeJson(QUEUE, queue);
const today = new Date().toISOString().slice(0, 10);

const run = {
	started: new Date(),
	calls: 0,
	costUsd: 0,
	failures: [] as string[],
	/** Runs per skill and model, for the summary: which model did the judging. */
	models: new Map<string, number>()
};

/**
 * Set when the run should stop scheduling work: the usage limit was hit, or several runs in a row
 * ended without a result (the Mac went to sleep, the network dropped). Items whose run was
 * aborted stay as they were, so the next `pnpm update-athletes` picks them up again.
 */
let halted: string | undefined;
let abortedInARow = 0;
const MAX_ABORTED_IN_A_ROW = 3;

function log(entry: Record<string, unknown>) {
	writeFileSync(LOG, `${JSON.stringify({ at: new Date().toISOString(), ...entry })}\n`, {
		flag: 'a'
	});
}

async function skill(name: string, args: string, model = opt.model): Promise<RunResult> {
	const started = Date.now();
	const res = await runSkill(name, args, {
		root: ROOT,
		maxTurns: MAX_TURNS[name],
		...(TIMEOUT_MINUTES[name] && { timeoutMs: TIMEOUT_MINUTES[name] * 60_000 }),
		...(model && { model })
	});
	run.calls++;
	run.costUsd += res.costUsd;
	if (res.model) {
		const key = `${name}: ${res.model}`;
		run.models.set(key, (run.models.get(key) ?? 0) + 1);
	}
	const seconds = Math.round((Date.now() - started) / 1000);
	log({
		skill: name,
		args,
		model: res.model,
		seconds,
		ok: res.ok,
		error: res.error,
		costUsd: res.costUsd,
		turns: res.turns,
		denials: res.permissionDenials,
		denied: res.denied,
		result: parseResult(res.text)
	});
	console.log(
		`  ${res.ok ? '✓' : '✗'} ${name} ${args} (${seconds}s${res.error ? `: ${res.error}` : ''})`
	);
	if (res.aborted) {
		abortedInARow++;
		if (!halted && res.error?.startsWith('stopped:')) halted = res.error;
		else if (!halted && abortedInARow >= MAX_ABORTED_IN_A_ROW)
			halted = `stopped: ${abortedInARow} Claude runs in a row ended without a result (asleep or offline?)`;
	} else abortedInARow = 0;
	if (res.error?.startsWith('stopped:') && !res.aborted) {
		// Never fall back to API billing: stop the whole run.
		console.error(res.error);
		process.exit(1);
	}
	return res;
}

/** Run `fn` over items with at most `concurrency` in flight. */
async function pool<T>(items: T[], fn: (item: T) => Promise<void>) {
	let next = 0;
	const worker = async () => {
		while (!halted && next < items.length) await fn(items[next++]);
	};
	await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
}

function update(item: QueueItem, next: QueueItem) {
	queue = queue.map((q) => (q === item ? next : q));
	saveQueue();
	return next;
}

const pnpm = (...args: string[]) =>
	spawnSync('pnpm', ['-s', ...args], { cwd: ROOT, stdio: 'inherit' }).status === 0;

// ---- steps ------------------------------------------------------------------------------

function hasSportValues(): (sport: string, gender: 'm' | 'f') => boolean {
	const { sports } = loadDataset();
	return (sport, gender) => !!sports.find((s) => s.id === sport)?.values[gender];
}

/** Candidates per find-athletes run; bigger requests get vague and repetitive. */
const FIND_ROUND = 50;

async function find() {
	const limit = opt.limit ? Number(opt.limit) : Infinity;
	const pendingCount = () =>
		queue.filter((q) => ['queued', 'blocked', 'researched'].includes(q.status)).length;
	const startPending = pendingCount();
	// Rounds of at most FIND_ROUND; each round sees the queue the previous one filled.
	for (let round = 1; round <= 20; round++) {
		const data = loadDataset();
		const missing = target - data.athletes.length - pendingCount();
		const wanted = Math.min(missing, limit - (pendingCount() - startPending));
		if (wanted <= 0) {
			if (round === 1)
				console.log(
					`find: nothing to do (${data.athletes.length} athletes + ${pendingCount()} pending, target ${target})`
				);
			return;
		}
		const count = Math.min(wanted, FIND_ROUND);
		const gaps = coverageText(
			coverage(
				data.athletes.map((a) => a.athlete),
				data.sports,
				new Date().getFullYear()
			),
			target
		);
		console.log(`find: round ${round}, ${count} candidates`);
		if (dryRun || halted) return;
		rmSync(CANDIDATES, { force: true });
		const res = await skill('find-athletes', `${count} ${gaps}`);
		const candidates = readJson<Candidate[]>(CANDIDATES, []);
		if (!res.ok || candidates.length === 0) {
			run.failures.push(`find-athletes round ${round} produced no candidates`);
			return;
		}
		const existing = new Set(data.athletes.map((a) => a.athlete.slug));
		const before = queue.length;
		queue = mergeCandidates(queue, candidates, existing, rejected);
		saveQueue();
		const added = queue.length - before;
		console.log(`find: queued ${added} new of ${candidates.length} proposed`);
		if (added === 0) return; // only repeats: the finder has run dry for now
	}
}

async function scoreSports(
	todo: { sport: string; gender: 'm' | 'f'; name?: string }[] = sportsToScore(
		queue,
		hasSportValues()
	)
) {
	if (todo.length === 0) return;
	console.log(`sports: ${todo.map((t) => `${t.sport}:${t.gender}`).join(', ')}`);
	if (dryRun) return;
	// In parallel: each run writes its own fragment; they are merged below, one writer.
	mkdirSync(SPORT_FRAGMENTS, { recursive: true });
	await pool(todo, async (t) => {
		await skill('score-sport', [t.sport, t.gender, t.name ?? ''].join(' ').trim());
	});
	const path = join(ROOT, 'data', 'sports.json');
	const merged: string[] = [];
	let sports = Sports.parse(JSON.parse(readFileSync(path, 'utf8')));
	for (const t of todo) {
		const file = join(SPORT_FRAGMENTS, `${t.sport}-${t.gender}.json`);
		const fragment = Sport.safeParse(readJson<unknown>(file, null));
		if (!fragment.success || !fragment.data.values[t.gender]) {
			run.failures.push(`score-sport ${t.sport}:${t.gender} wrote no valid fragment`);
			continue;
		}
		sports = mergeSport(sports, fragment.data, t.gender);
		rmSync(file);
		merged.push(`${t.sport}:${t.gender}`);
	}
	writeJson(path, sports);
	if (merged.length)
		writeJson(SOURCED, [...new Set([...readJson<string[]>(SOURCED, []), ...merged])]);
	const ok = hasSportValues();
	queue = queue.map((q) =>
		q.status === 'blocked' && ok(q.sport, q.gender) ? { ...q, status: 'queued' } : q
	);
	saveQueue();
}

async function research() {
	const limit = opt.limit ? Number(opt.limit) : Infinity;
	const todo = queue.filter((q) => q.status === 'queued').slice(0, limit);
	if (todo.length === 0) return;
	console.log(`research: ${todo.length} athletes in batches of ${BATCH}`);
	if (dryRun) return;
	await pool(chunk(todo, BATCH), async (batch) => {
		const args = batch
			.map((item) =>
				[item.name, item.sport, item.gender, ...(item.refresh ? ['refresh'] : [])].join(' | ')
			)
			.join(' ;; ');
		const res = await skill('research-athlete', args);
		if (res.aborted) return;
		const byName = batchResults(parseResult(res.text), (e) => slugify(String(e.name ?? '')));
		for (const item of batch) {
			const next = update(item, afterResearch(item, byName.get(slugify(item.name)) ?? null));
			if (next.status === 'rejected')
				rejected.push({ name: next.name, reason: next.reason ?? '', date: today });
		}
		writeJson(REJECTED, rejected);
	});
}

async function verify() {
	const todo = queue.filter((q) => q.status === 'researched');
	if (todo.length === 0) return;
	console.log(`verify: ${todo.length} athletes in batches of ${BATCH}`);
	if (dryRun) return;
	await pool(chunk(todo, BATCH), async (batch) => {
		const res = await skill('verify-athlete', batch.map((item) => item.slug).join(' '));
		if (res.aborted) return;
		const bySlug = batchResults(parseResult(res.text), (e) => String(e.slug ?? ''));
		for (const item of batch) {
			const next = update(item, afterVerify(item, bySlug.get(item.slug!) ?? null));
			if (next.status === 'rejected') {
				rmSync(join(ROOT, 'data', 'athletes', `${item.slug}.json`), { force: true });
				rejected.push({ name: next.name, slug: next.slug, reason: next.reason ?? '', date: today });
			}
		}
		writeJson(REJECTED, rejected);
	});
}

/**
 * Existing athletes that fail a lint (e.g. a new rule such as the career red line) go back to
 * the verifier to be fixed. A rejection here never deletes an established athlete: it is only
 * reported.
 */
async function recheck() {
	// The Wikidata facts (birth and death years, labels) are fetched once for the whole run.
	const people = await peopleByIds(loadDataset().athletes.map((a) => a.athlete.id));
	const failing = () =>
		loadDataset()
			.athletes.map((a) => a.athlete)
			.filter((a) => {
				const person = people.get(a.id);
				return lintAthlete(a).length > 0 || (person && lintAgainstWikidata(a, person).length > 0);
			})
			.map((a) => a.slug);
	const todo = failing();
	if (todo.length === 0) return;
	console.log(`recheck: ${todo.length} athletes fail a lint, in batches of ${BATCH}`);
	if (dryRun) return;
	await pool(chunk(todo, BATCH), async (slugs) => {
		const res = await skill('verify-athlete', slugs.join(' '));
		const bySlug = batchResults(parseResult(res.text), (e) => String(e.slug ?? ''));
		for (const slug of slugs) {
			const r = bySlug.get(slug);
			if (r?.status === 'rejected')
				run.failures.push(`recheck: verifier would reject ${slug}: ${r.reason}`);
		}
	});
	const left = failing();
	if (left.length) run.failures.push(`recheck: still failing a lint: ${left.join(', ')}`);
}

/**
 * Review every sport's values: estimated nation counts are re-sourced, and each value is labelled
 * sourced, derived or estimate. Each run writes research/sports/<id>.json; merged here, one writer.
 */
async function reviewSports() {
	const done = new Set(readJson<string[]>(REVIEWED, []));
	const todo = loadDataset()
		.sports.map((s) => s.id)
		.filter((id) => !done.has(id));
	if (todo.length === 0) return;
	console.log(`review: ${todo.length} sports`);
	if (dryRun) return;
	mkdirSync(SPORT_FRAGMENTS, { recursive: true });
	await pool(todo, async (id) => {
		await skill('review-sport-values', id);
	});
	const path = join(ROOT, 'data', 'sports.json');
	let sports = Sports.parse(JSON.parse(readFileSync(path, 'utf8')));
	const merged: string[] = [];
	for (const id of todo) {
		const file = join(SPORT_FRAGMENTS, `${id}.json`);
		const fragment = Sport.safeParse(readJson<unknown>(file, null));
		if (!fragment.success || fragment.data.id !== id) {
			run.failures.push(`review-sport-values ${id} wrote no valid fragment`);
			continue;
		}
		sports = mergeReview(sports, fragment.data);
		rmSync(file);
		merged.push(id);
	}
	writeJson(path, sports);
	writeJson(REVIEWED, [...done, ...merged]);
}

/** Batch size for rewrite-summary: no web research, so a run handles more athletes. */
const REWRITE_BATCH = 10;

/**
 * Summaries and field-depth rationales that explain a rank through the sport (rubric "Summary")
 * are rewritten from the files alone. Resumable: the check itself is the to-do list.
 */
async function rewriteTexts() {
	const todo = loadDataset()
		.athletes.map((a) => a.athlete)
		.filter(
			(a) =>
				sportFactorWord(a.summary.en, 'summary') ||
				sportFactorWord(a.scores.fieldDepth.rationale.en, 'fieldDepth')
		)
		.map((a) => a.slug);
	if (todo.length === 0) return;
	console.log(`rewrite: ${todo.length} athletes in batches of ${REWRITE_BATCH}`);
	if (dryRun) return;
	await pool(chunk(todo, REWRITE_BATCH), async (slugs) => {
		const res = await skill('rewrite-summary', slugs.join(' '));
		if (parseResult(res.text)?.status !== 'rewritten')
			run.failures.push(`rewrite-summary ${slugs.join(' ')}`);
	});
}

/**
 * Add Swedish to every text that lacks it: athlete texts (new, verified or calibrated) in
 * parallel, then sports' value notes one batch at a time, since every sport is in sports.json.
 */
async function translate() {
	const data = loadDataset();
	const athletes = data.athletes
		.map((a) => a.athlete)
		.filter((a) => untranslated(a).length > 0)
		.map((a) => a.slug);
	const sports = data.sports
		.filter((s) => untranslatedSport(s).length > 0)
		.map((s) => `sport:${s.id}`);
	if (athletes.length === 0 && sports.length === 0) return;
	console.log(
		`translate: ${athletes.length} athletes and ${sports.length} sports in batches of ${TRANSLATE_BATCH}`
	);
	if (dryRun) return;
	const run1 = async (items: string[]) => {
		const res = await skill('translate', items.join(' '), opt['translate-model']);
		if (parseResult(res.text)?.status !== 'translated')
			run.failures.push(`translate ${items.join(' ')}`);
	};
	await pool(chunk(athletes, TRANSLATE_BATCH), run1);
	for (const batch of chunk(sports, TRANSLATE_BATCH)) {
		if (halted) break;
		await run1(batch);
	}
}

/**
 * Athletes per story run: one Wikipedia article each, read closely and often in several fetches,
 * so small batches; a slow or retried run then loses little.
 */
const STORY_BATCH = 2;

/** The athletes --only names, or all. */
function onlySlugs(slugs: string[]): string[] {
	const only = opt.only?.split(',');
	return only ? slugs.filter((s) => only.includes(s)) : slugs;
}

/** Write a career story for every athlete without one (rubric "Career story"). */
async function writeStories() {
	const todo = onlySlugs(
		loadDataset()
			.athletes.map((a) => a.athlete)
			.filter((a) => !a.story)
			.map((a) => a.slug)
			.sort()
	);
	if (todo.length === 0) return;
	console.log(`write stories: ${todo.length} athletes in batches of ${STORY_BATCH}`);
	if (dryRun) return;
	await pool(chunk(todo, STORY_BATCH), async (slugs) => {
		const res = await skill('write-story', slugs.join(' '));
		if (parseResult(res.text)?.status !== 'written')
			run.failures.push(`write-story ${slugs.join(' ')}`);
		// A new story needs checking again.
		const verified = new Set(readJson<string[]>(VERIFIED_STORIES, []));
		for (const s of slugs) verified.delete(s);
		writeJson(VERIFIED_STORIES, [...verified]);
	});
}

/**
 * Fact-check every story not yet verified, in runs separate from the writer's (resumable: the
 * verified slugs are recorded).
 */
async function verifyStories() {
	const verified = new Set(readJson<string[]>(VERIFIED_STORIES, []));
	const todo = onlySlugs(
		loadDataset()
			.athletes.map((a) => a.athlete)
			.filter((a) => a.story && !verified.has(a.slug))
			.map((a) => a.slug)
			.sort()
	);
	if (todo.length === 0) return;
	console.log(`verify stories: ${todo.length} athletes in batches of ${STORY_BATCH}`);
	if (dryRun) return;
	await pool(chunk(todo, STORY_BATCH), async (slugs) => {
		const res = await skill('verify-story', slugs.join(' '));
		if (parseResult(res.text)?.status !== 'verified') {
			run.failures.push(`verify-story ${slugs.join(' ')}`);
			return;
		}
		for (const s of slugs) verified.add(s);
		writeJson(VERIFIED_STORIES, [...verified]);
	});
}

/** Athletes per expand-achievements run: one Wikipedia article each. */
const EXPAND_BATCH = 10;

/** Bring every athlete to four to six achievements (rubric check). Resumable: the check is the to-do list. */
async function expandAchievements() {
	const todo = loadDataset()
		.athletes.map((a) => a.athlete)
		.filter((a) => a.achievements.length < 4)
		.map((a) => a.slug)
		.sort();
	if (todo.length === 0) return;
	console.log(`expand achievements: ${todo.length} athletes in batches of ${EXPAND_BATCH}`);
	if (dryRun) return;
	await pool(chunk(todo, EXPAND_BATCH), async (slugs) => {
		const res = await skill('expand-achievements', slugs.join(' '));
		if (parseResult(res.text)?.status !== 'expanded')
			run.failures.push(`expand-achievements ${slugs.join(' ')}`);
	});
}

/** Re-judge longevity sport by sport (rubric "Longevity"). Resumable: finished sports are recorded. */
async function rescoreLongevity() {
	const done = new Set(readJson<string[]>(RESCORED, []));
	const todo = [...new Set(loadDataset().athletes.map((a) => a.athlete.sport))]
		.filter((id) => !done.has(id) && (!opt.sports || opt.sports.split(',').includes(id)))
		.sort();
	if (todo.length === 0) return;
	console.log(`rescore longevity: ${todo.join(', ')}`);
	if (dryRun) return;
	// Parallel across sports: each run edits only its own sport's files.
	await pool(todo, async (sport) => {
		const res = await skill('rescore-longevity', sport);
		if (parseResult(res.text)?.status !== 'rescored') {
			run.failures.push(`rescore-longevity ${sport}`);
			return;
		}
		done.add(sport);
		writeJson(RESCORED, [...done]);
	});
}

async function calibrate(sports: string[]) {
	if (sports.length === 0) return;
	console.log(`calibrate: ${sports.join(', ')}`);
	if (dryRun) return;
	// Parallel across sports: each run edits only its own sport's files.
	await pool(sports, async (sport) => {
		const res = await skill('calibrate-sport', sport);
		if (parseResult(res.text)?.status !== 'calibrated')
			run.failures.push(`calibrate-sport ${sport}`);
	});
}

// ---- main -------------------------------------------------------------------------------

const before = new Set(loadDataset().athletes.map((a) => a.athlete.slug));
console.log(
	`update-athletes: ${before.size} athletes, target ${target}${dryRun ? ' (dry run)' : ''}`
);

if (opt['refresh-active']) {
	const data = loadDataset();
	const items = refreshItems(
		data.athletes.map((a) => a.athlete),
		queue,
		new Date()
	);
	queue = [...queue, ...items];
	if (!dryRun) saveQueue();
	console.log(`refresh: ${items.length} active athletes re-queued`);
}

const verifiedBefore = new Set(queue.filter((q) => q.status === 'verified').map((q) => q.slug));
if (!opt['no-find']) await find();
if (opt['review-sports']) await reviewSports();
if (opt['source-sports']) {
	// Resumable: rows sourced by an earlier (interrupted) run are skipped.
	const done = new Set(readJson<string[]>(SOURCED, []));
	await scoreSports(
		loadDataset()
			.sports.flatMap((s) =>
				(['m', 'f'] as const).filter((g) => s.values[g]).map((gender) => ({ sport: s.id, gender }))
			)
			.filter((t) => !done.has(`${t.sport}:${t.gender}`))
	);
}
await scoreSports();
await research();
// Candidates whose sport turned out to be missing: score it, then research them too.
if (queue.some((q) => q.status === 'blocked')) {
	await scoreSports();
	await research();
}
await verify();
if (opt.recheck) await recheck();
if (opt['rewrite-texts']) await rewriteTexts();
if (opt['rescore-longevity']) await rescoreLongevity();
if (opt['expand-achievements']) await expandAchievements();
if (opt['write-stories']) await writeStories();
if (opt['verify-stories']) await verifyStories();

const newlyVerified = queue.filter((q) => q.status === 'verified' && !verifiedBefore.has(q.slug));
await calibrate(
	opt.recalibrate
		? [...new Set(loadDataset().athletes.map((a) => a.athlete.sport))]
				.filter((id) => !opt.sports || opt.sports.split(',').includes(id))
				.sort()
		: [...new Set(newlyVerified.filter((q) => !q.refresh).map((q) => q.sport))]
);

await translate();

if (!dryRun) {
	const slugs = newlyVerified.map((q) => q.slug!);
	if (slugs.length && !pnpm('data:enrich', ...slugs)) run.failures.push('data:enrich');
	// Agents write JSON in their own style; format it so `pnpm check` passes.
	if (!pnpm('format')) run.failures.push('format');
	if (!pnpm('data:validate')) run.failures.push('data:validate');
}

if (halted) run.failures.unshift(`${halted}. Rerun \`pnpm update-athletes\` to continue.`);

// ---- summary ----------------------------------------------------------------------------

const after = loadDataset().athletes.map((a) => a.athlete.slug);
const added = after.filter((s) => !before.has(s));
const minutes = Math.round((Date.now() - run.started.getTime()) / 60_000);
const counts = (status: string) => queue.filter((q) => q.status === status).length;
const summary = [
	`# Update run ${run.started.toISOString()}`,
	'',
	`- Athletes: ${before.size} → ${after.length} (+${added.length})`,
	`- Queue: ${counts('queued')} queued, ${counts('blocked')} blocked, ${counts('verified')} verified, ${counts('rejected')} rejected, ${counts('duplicate')} duplicates, ${counts('failed')} failed`,
	`- ${run.calls} Claude runs in ${minutes} min (notional API cost $${run.costUsd.toFixed(2)}; billed to the subscription)`,
	...(run.models.size
		? [`- Models: ${[...run.models].map(([k, n]) => `${k} (${n})`).join(', ')}`]
		: []),
	...(run.failures.length ? ['', '## Problems', ...run.failures.map((f) => `- ${f}`)] : []),
	...(added.length ? ['', '## Added', ...added.map((s) => `- ${s}`)] : []),
	'',
	'Nothing is committed. Review with `git status` / `pnpm data:rank`, then commit and push.'
].join('\n');

console.log(`\n${summary}`);
if (!dryRun) {
	mkdirSync(join(DIR, 'runs'), { recursive: true });
	writeFileSync(
		join(DIR, 'runs', `${run.started.toISOString().replace(/[:.]/g, '-')}.md`),
		`${summary}\n`
	);
}
process.exit(run.failures.length ? 1 : 0);
