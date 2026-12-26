# Project Context

**top-athletes** is a public, bilingual (en/sv) site that ranks the greatest athletes of all
time with a multi-factor model (dominance, practitioner pool, country breadth, economic pull,
era correction). Visitors can re-weight or switch off each factor. **`PLAN.md` is the source of
truth for decisions and what's next. Read it before starting work.** The ranking methodology is
in `docs/methodology.md`.

The pages are a client-side SvelteKit SPA, like the owner's other apps (msvens/chess). All
athlete and sport data lives as files in this repo (`data/`). **Data is changed only through the
repo**, by hand, with the Claude Code research skills (`agent/skills/`) or with the `pnpm data:*`
scripts. A small Node backend (adapter-node + Postgres, after msvens/cv) handles only sign-in,
visitors' feedback and its moderation; it never touches `data/`. `DEPLOY.md` says what running it
needs.

`pre-claude/` holds the original LLM-generated datasets. They are inconsistent (duplicates, and
sport-level values that vary per athlete). Use them as a candidate name list only, never as
data.

# Commands

- Gate (run before committing): `pnpm check` (svelte-check + prettier + eslint + tests + build)
- Dev server: `pnpm dev`, **port 3005** (chess 3001, cv 3004, mphotos-svelte 3000)
- Build / preview: `pnpm build` · `pnpm preview` (also port 3005) · production: `pnpm start`
- Database: `pnpm db:generate` (after changing `src/lib/server/db/schema.ts`) · `pnpm db:migrate`
  · `pnpm db:studio` · `pnpm db:seed` (fake users, votes and reports; local databases only). Dev needs a local Postgres and `.env` (`.env.example`); sign-in codes are
  printed in the dev server's terminal. One-time setup: `pnpm admin:google-id <email>`, then
  connect the Gmail sender in `/admin/mail` (DEPLOY.md).
- Test: `pnpm test` (Vitest, `TZ=Europe/Stockholm`) · watch: `pnpm test:watch`
- Format: `pnpm format`
- Data: `pnpm data:validate` (part of `pnpm check`) · `pnpm data:rank [--gender m|f] [--set wE=0 ...]`
  · `pnpm data:check <slug…> [--network]` · `pnpm data:wikidata "<name>"` · `pnpm data:enrich`
  · `pnpm data:report`
- **Update the data:** `pnpm update-athletes [--limit n] [--dry-run]` (run overnight with `caffeinate -i`). This is the unattended
  research pipeline (see PLAN.md "Research pipeline"). It runs Claude Code headless and never
  commits.

# Conventions

- **Svelte 5 runes only.** Runes mode is forced in `vite.config.ts`.
- **Follow msvens/chess.** For architecture (rendering, routing, state, i18n, head tags), check
  how `../chess` does it and match it, or raise the difference with the owner first.
- **Rendering:** the pages are a client-only SPA: `ssr = false`, `prerender = false` in the root
  `+layout.ts`, served by `adapter-node` (the same shell for every page). The ranking and all
  public pages never need the server beyond static files.
- **The backend is only for accounts** (after msvens/cv): sign-in (`/api/auth/*`, Better Auth with
  Google or an emailed code), `/api/*` for signed-in users, `/account` and `/admin`. Server code
  lives in `$lib/server/` (db, auth, mail, services); routes stay thin. Server `load`s and
  `+server.ts` are for those routes only.
  - Who may reach what is one pure function, `checkRequest` in `$lib/server/auth/guard.ts`
    (tested); `hooks.server.ts` only applies it. Every admin load and action also calls
    `requireAdmin`.
  - **The admin** is the user linked to the Google account `ADMIN_GOOGLE_ID` (environment only,
    never in the repo). No stored roles.
  - Env vars are declared and validated in `src/env.ts`, read from `$app/env/private`.
  - The database holds users, sessions and feedback, never athlete data. Migrations in
    `drizzle/migrations/` are generated, committed and never edited; they run as a deploy step.
    Service tests use PGlite (`$lib/server/testing/testDb.ts`).
  - **Feedback never changes `data/`.** Reports and the athlete page's higher/lower votes are
    read and judged (later by the pipeline); they never move a score or a rank, and data still
    changes only through the repo. Vote reasons are public to every visitor, without names;
    counts only show as a label (`talkLabel` in `$lib/model/feedback.ts`).
- **Data loading:** `pnpm data:export` (run by `predev` and `prebuild`) validates `data/` with zod
  and writes `static/data/` (gitignored): `ranking.json` (slim athletes, see
  `$lib/ranking/types.ts`), `sports.json`, `credits.json` and `athletes/<slug>.json`. The
  `dataset` store fetches `ranking.json` and `sports.json` once; athlete pages fetch their own
  file. zod never reaches the browser.
- **Head tags:** every page renders exactly one `PageHead` (title with the site suffix,
  description, noindex), ported from chess. Not-found states use `NotFound`, which adds noindex.
  While data loads, the title names the section, never "not found". The repo holds no domain.
- **The ranking is `/ranking`, an athlete `/ranking/<slug>`** (their rank and why). The old
  `/athletes` and `/athletes/<slug>` redirect there with their query (old shared links). Athlete
  data stays at `/data/athletes/<slug>.json`.
- **Other routes are plural** for the collection and the item:
  `/sports`, `/countries` (slug = English name) and `/decades` (`1990s`). `/` is the front
  page (`$lib/components/home/Home.svelte`); the navbar brand links to it.
- **Navbar:** mellow-ui's `Navbar` (`position="fixed"`), wrapped in `layout/Navbar.svelte` and
  fed from data (`$lib/components/layout/nav.ts`), as in chess: brand left, sections in the
  middle, Tune and the theme, language and account buttons right, a menu on phones.
- **Tune:** the dials live in one global panel (`TunePanel`, opened by "Tune" in the navbar,
  which stays in the bar on phones too and names the preset when it isn't Balanced). It has no
  scrim, so the page behind it can be watched changing. Filters are page state on the ranking page,
  not dials.
- **Levers:** era correction and field depth are on/off switches (stored as 1/0); `$lib/model/levers.ts`
  says which levers are inert at the current settings, `$lib/model/presets.ts` holds the presets.
  Ranks are competition ranks: totals that show the same are a tie (`T2`), ordered by the default
  ranking (`rankWithTies` in `$lib/ranking/ranking.ts`).
- **Every page follows the visitor's settings:** ranks, "best athlete" columns and the sport
  multiplier are computed at `settings.current` (`ranksAt` in `$lib/ranking/ranking.ts`). Only
  the athlete page also shows the Balanced rank, next to the rank at the visitor's settings.
- **No state in the URL.** Model settings live in the `settings` store
  (`$lib/stores/settings.svelte.ts`), saved to localStorage only while they differ from the
  defaults; the root layout persists them. Filters (and search) belong to the page that has
  them (today only the ranking), as on chess's results page: not stored, never carried to other
  pages. A page with filters exports a SvelteKit `snapshot`, so they come back on browser back
  (e.g. from an athlete page), and are reset when the visitor leaves the page any other way.
- **The one exception is a shared link:** "Share settings" copies `/ranking?c=30&pk=90`
  (`$lib/ranking/shareSettings.ts`, non-default values only). Opening it applies the settings,
  saves them, and strips the query from the address.
- **Languages:**
  - **Never in the URL.** The language is a preference in the `language` store
    (`$lib/stores/language.svelte.ts`, `localStorage.language`), so a shared link opens in the
    receiver's language: a stored choice, then `navigator.languages`, then `en`.
  - The root layout calls `initLanguage()` before pages render and keeps `<html lang>` in sync.
  - Components read `language.current`; they don't take a `lang` prop.
  - All UI strings go through `$lib/translations.ts`, with no inline `lang === 'sv' ? …`.
  - Translatable data fields are `{ en, sv }` objects. Athlete texts may lack `sv` (added by the
    pipeline's translate step); show them with `localize` from `$lib/model/text.ts`, which falls
    back to English.
- **Theme:** class-based dark mode, from mellow-ui's `createTheme`. An explicit choice is stored in
  `localStorage.theme`; otherwise the OS preference applies (as in mphotos-svelte; chess defaults to
  dark). Other localStorage goes through the safe wrappers in `$lib/storage.ts`. The pre-paint
  script in `app.html` and `$lib/stores/theme.svelte.ts` must agree.
- **Stores hold state + actions only.** No `$effect` in stores, so they can be unit-tested. The
  root layout owns the side effects.
- **Components come from mellow-ui** (`@msvens/mellow-ui`, a git tag in `package.json`; the
  owner's shared library, also used by chess). Check its COMPONENTS.md before building a UI
  component. What it lacks is reported to the library, not patched around in the app; app-only
  parts (Tune panel, flags, photos) stay in `$lib/components`.
- **Styling:** Tailwind v4 via `@tailwindcss/vite`, stylesheet at `src/routes/layout.css`, which
  imports mellow-ui's `theme.css`. Prefer its role colours (`surface`, `fg`, `fg-muted`, `line`,
  `accent`, `danger-text`) to fixed greys. Use no dynamic class strings; use explicit class maps
  instead. Icons come from `svelte-hero-icons`.
- **Tests:** `*.svelte.test.ts` run in jsdom (the `client` project). All other `*.test.ts` run in
  Node (the `server` project), including `scripts/**`. Keep logic (scoring, i18n, data
  validation) in pure functions tested without rendering. Test our logic, not the libraries.
- **No lint or type suppressions** (`eslint-disable`, `@ts-ignore`, `@ts-expect-error`). Fix the
  design instead.

# Domain rules

- **Sport values are per sport × gender**, stored in `data/sports.json` as raw numbers
  (`practitioners`, `nations`, `earnings`), each with a basis, sources and a `confidence`. They
  become P/B/E scores only through `src/lib/model/sportScores.ts`. Never store P/B/E per athlete.
- **Written athlete texts are lever-neutral:** a summary (and the career story) describes the athlete's dominance, never
  the sport's pool, reach or money (`data:check` flags it). Anything that depends on the settings
  is computed on the page (`$lib/ranking/standing.ts`, and the "why this rank" notes in
  `$lib/ranking/guidance.ts`).
- **Athlete scores** are `peak`, `longevity`, `fieldDepth` and `culturalImpact` (0–100, each
  with a rationale in English, Swedish optional). They are always relative to the athlete's own sport and gender, and
  judged against `data/rubric.md` and its anchor athletes.
- The era correction pulls an old career's E toward the baseline (median E). It must never
  multiply E down. It lowers old athletes from today's rich sports and raises old athletes from
  poor ones.
- The sport level is the unit. The discipline (sprint, Greco-Roman, ...) is a display label only.
- Excluded by rule: Paralympic/adaptive sports. Don't reintroduce the abandoned approaches listed
  in `docs/methodology.md` (individual career earnings, raw or era-adjusted).
- Athlete identity is the Wikidata QID. Country codes are IOC codes from `data/countries.json`.
  Images come only from Wikimedia Commons, self-hosted as WebP renditions with attribution
  stored in the data, in `static/photos/<slug>/`. Never commit downloaded originals (they go in
  `.cache/`).
- **No static folder at a route's path.** `static/x/<slug>/` next to a `/x/<slug>` page clashes
  with the page (it made nginx answer 403 when it served the static build); that is why photos
  live in `/photos`, not `/athletes`.
- After changing model code, defaults or anchors, run `pnpm data:rank` (with `--set`
  variants) and check that the anchors still look sane.

# Research pipeline

- **The skills in `agent/skills/` are the research instructions.** They form a plugin loaded with
  `--plugin-dir agent`, not project skills, so headless runs can use `--restricted`. Run one by
  hand with `claude --plugin-dir agent` → `/top-athletes:research-athlete <name>`.
- **Headless runs must use the Claude subscription, never an API key.** `scripts/lib/claude.ts`
  strips `ANTHROPIC_*` and stops a run whose init event reports an API key. Keep it that way.
- **The pipeline's permissions are in `buildSettings` (`scripts/lib/claude.ts`).** Fetched web
  pages are untrusted, so keep edits limited to `data/` and `research/` and shell commands to
  `pnpm data:*`.
- `research/` is the pipeline's state (gitignored). Deleting it forgets the queue and the
  rejected names.
- Skills return their result as **one JSON line at the end**, which `parseResult` in
  `scripts/lib/pipeline.ts` reads. Change both together.

# Behavior Rules

- Question inherited decisions, including ones copied from `../cv`, `../chess` or
  `../mphotos-svelte`. A convention is only here because it has a reason. If it doesn't, say so.
- Ask before assuming when requirements are ambiguous.
- Write minimum code to solve the stated problem. No preemptive abstraction.
- Only modify files and functions directly involved in the current task.
- Say "I'm not sure" when uncertain rather than confabulating.

# Committing

1. Run `pnpm check`. Abort and report if anything fails.
2. Review `git status` / diffs and propose a logical commit grouping.
3. Commit only when explicitly asked. No Claude attribution / `Co-Authored-By`. Push only when
   asked.
