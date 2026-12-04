# Project Context

**top-athletes** is a public, bilingual (en/sv) site that ranks the greatest athletes of all
time with a multi-factor model (dominance, practitioner pool, country breadth, economic pull,
era correction). Visitors can re-weight or switch off each factor. **`PLAN.md` is the source of
truth for decisions and what's next. Read it before starting work.** The ranking methodology is
in `docs/methodology.md`.

It is a fully prerendered static SvelteKit site. All data lives as files in this repo
(`data/`). There is no database, no backend and no admin UI. **Data is changed only through
the repo**, by hand, with the Claude Code research skills (`.claude/skills/`) or with the
`pnpm data:*` scripts. Hosting is the owner's own nginx, which serves `build/`.

`pre-claude/` holds the original LLM-generated datasets. They are inconsistent (duplicates, and
sport-level values that vary per athlete). Use them as a candidate name list only, never as
data.

# Commands

- Gate (run before committing): `pnpm check` (svelte-check + prettier + eslint + tests + build)
- Dev server: `pnpm dev`, **port 3005** (chess 3001, cv 3004, mphotos-svelte 3000)
- Build / preview: `pnpm build` · `pnpm preview` (also port 3005)
- Test: `pnpm test` (Vitest, `TZ=Europe/Stockholm`) · watch: `pnpm test:watch`
- Format: `pnpm format`
- Data: `pnpm data:validate` (part of `pnpm check`) · `pnpm data:rank [--gender m|f] [--set wE=0 ...]`

# Conventions

- **Svelte 5 runes only.** Runes mode is forced in `vite.config.ts`.
- **Rendering:** `adapter-static`, `prerender = true` and `trailingSlash = 'always'` in the root
  `+layout.ts`. Every page is built to `<path>/index.html`.
- **Data loading:** pages read `data/` in `+page.server.ts` `load` functions via
  `$lib/server/data.ts`. These run at build time only and are serialised into the page, so zod
  and the full athlete files never reach the browser. Ship slim shapes (see
  `$lib/ranking/types.ts`).
- Dynamic routes list their pages with `entries` (only valid in page files, not layouts).
- No form actions or `+server.ts` endpoints that need a runtime: there is no server in
  production.
- **URL state:** shareable settings live in the query string (`$lib/ranking/urlState.ts`).
  Prerendered HTML can't read the query, so pages apply it in `afterNavigate`. Not `onMount`:
  `replaceState` throws until the router has hydrated.
- **Languages:**
  - Every user-facing page lives under `src/routes/[lang=lang]/`, so URLs are `/en/...` and
    `/sv/...`.
  - `/` picks the language in the browser: a stored choice (`localStorage.lang`), then
    `navigator.languages`, then `en`.
  - `hooks.server.ts` sets `<html lang>` at prerender time.
  - All UI strings go through `$lib/translations.ts`, with no inline `lang === 'sv' ? …`.
  - Translatable data fields are `{ en, sv }` objects.
  - Internal links are built as `/{lang}/...`.
- **Theme:** class-based dark mode. An explicit choice is stored in `localStorage.theme`;
  otherwise the OS preference applies. The pre-paint script in `app.html` and
  `$lib/stores/theme.svelte.ts` must agree.
- **Stores hold state + actions only.** No `$effect` in stores, so they can be unit-tested. The
  root layout owns the side effects.
- **Styling:** Tailwind v4 via `@tailwindcss/vite`, stylesheet at `src/routes/layout.css`. Use no
  dynamic class strings; use explicit class maps instead. Icons come from `svelte-hero-icons`.
- **Tests:** `*.svelte.test.ts` run in jsdom (the `client` project). All other `*.test.ts` run in
  Node (the `server` project), including `scripts/**`. Keep logic (scoring, i18n, data
  validation) in pure functions tested without rendering. Test our logic, not the libraries.
- **No lint or type suppressions** (`eslint-disable`, `@ts-ignore`, `@ts-expect-error`). Fix the
  design instead.

# Domain rules

- **Sport values are per sport × gender**, stored in `data/sports.json` as raw numbers
  (`practitioners`, `nations`, `earnings`), each with a basis, sources and a `confidence`. They
  become P/B/E scores only through `src/lib/model/sportScores.ts`. Never store P/B/E per athlete.
- **Athlete scores** are `peak`, `longevity`, `fieldDepth` and `culturalImpact` (0–100, each
  with an en/sv rationale). They are always relative to the athlete's own sport and gender, and
  judged against `data/rubric.md` and its anchor athletes.
- The era correction pulls an old career's E toward the baseline (median E). It must never
  multiply E down. It lowers old athletes from today's rich sports and raises old athletes from
  poor ones.
- The sport level is the unit. The discipline (sprint, Greco-Roman, ...) is a display label only.
- Excluded by rule: Paralympic/adaptive sports. Don't reintroduce the abandoned approaches listed
  in `docs/methodology.md` (individual career earnings, raw or era-adjusted).
- Athlete identity is the Wikidata QID. Country codes are IOC codes from `data/countries.json`.
  Images come only from Wikimedia Commons, self-hosted as WebP renditions with attribution
  stored in the data. Never commit downloaded originals (they go in `.cache/`).
- After changing model code, defaults or anchors, run `pnpm data:rank` (with `--set`
  variants) and check that the anchors still look sane.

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
