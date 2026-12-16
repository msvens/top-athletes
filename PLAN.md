# Plan: top-athletes

A public, bilingual (en/sv) web app that ranks the greatest athletes of all time with a
multi-factor model, where visitors can re-weight (or switch off) each factor and watch the ranking
change. Source material: `pre-claude/` (local only; methodology spec + three LLM-generated
datasets).

This file is the source of truth for decisions and progress. Tick boxes as phases complete.

## Status

| Phase | Scope                                                                      | State |
| ----- | -------------------------------------------------------------------------- | ----- |
| 0     | Repo + scaffold + tooling                                                  | ✅    |
| 1     | Data foundations: schema, scoring model, rubric, 22 anchors, validate/rank | ✅    |
| 2     | Thin UI: ranking list with sliders/toggles over the anchors (en/sv)        | ✅    |
| 3     | Research tooling: Claude Code skills, `enrich` (images), `report`          | ✅    |
| 4     | Bulk run to 500 athletes + sourcing the sport values                       | ✅    |
| 5     | Table + filters, athlete, sport and method pages, career checks, launch    | ✅    |

## Decisions

| Concern           | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Why                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Stack             | SvelteKit 2, Svelte 5 (runes forced), Tailwind v4, Vitest, pnpm, TS 6                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Same as `chess` / `mphotos-svelte` / `cv`.                                                                                                                                                                                                                                                                                                                              |
| Data store        | **Files in git** (`data/`) for athletes and sports; Postgres only for accounts and feedback                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | The site never writes athlete data at runtime. Git gives diffable, reviewable history of every scoring change, which matters for a contested ranking in a public repo. Claude Code works natively on files.                                                                                                                                                             |
| Editing           | **Only via the repo** (Claude Code skills, scripts, hand edits, PRs). The admin pages moderate feedback; they never edit data                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | An editor would be a second write path to keep in sync. Feedback is input to the pipeline, not a write path (2026-12-13).                                                                                                                                                                                                                                               |
| Rendering         | **Client-only SPA like `chess`** (`ssr = false`), served by `adapter-node`; data exported to `static/data/` at build and fetched at runtime                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Same design as the owner's other apps. Prerendering per language was tried first and forced the language into the URL (changed 2026-12-07). The ranking with custom weights is computed client-side (500 rows is instant). adapter-node since 2026-12-13, for sign-in and feedback only.                                                                                |
| Hosting           | Owner's own servers: a Node process, Postgres and a reverse proxy (`DEPLOY.md`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `DEPLOY.md` states only what this app needs; how it shares a server with anything else is the owner's concern, not the repo's.                                                                                                                                                                                                                                          |
| Accounts          | **Sign-in for feedback only**: Better Auth (after `cv`) with Google or an emailed code (sent through the Gmail API, as `mphotos`). One admin: the Google account `ADMIN_GOOGLE_ID`, environment only. Feedback is private; moderation (hide, delete, ban) and self-service account deletion exist before anything is ever shown publicly On the athlete page: "should rank higher/lower" votes with a required reason (one per person, changeable) and a flag beside each section for reports. No public counts: a "Talked about"/"Debated" label, the reasons readable anonymously by every visitor (no names, no nicknames), exact totals for the admin. Votes and reports are signals, never levers: they never change a score or a rank. | Login is a hurdle against spam and makes every report removable with its author (owner, 2026-12-11). Next: the pipeline triages feedback (`feedback:pull` + a `triage-feedback` skill). Votes need a reason because the point is to learn why people disagree, not a popularity contest (owner, 2026-12-15).                                                            |
| Languages         | en + sv from day one; a **preference in localStorage**, never in the URL                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | A shared link opens in the receiver's language (stored choice, then browser, then en). UI strings in `$lib/translations.ts`; data has `{ en, sv }` text fields.                                                                                                                                                                                                         |
| URL and state     | Plural routes (`/sports/<id>`; the ranking is `/ranking`, an athlete `/ranking/<slug>`); **no query strings**: settings in localStorage while non-default, filters as page state                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | As in chess. Settings are shared on purpose with "Share settings": a link whose query is applied, saved and removed.                                                                                                                                                                                                                                                    |
| Identity          | Wikidata QID is the athlete's unique key                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Kills duplicates (the pre-claude data had 56 exact + fuzzy dupes) and links to structured facts.                                                                                                                                                                                                                                                                        |
| Sport values      | **Per sport × gender**, stored as **raw sourced numbers** (people, nations, USD) → 0–100 by formula                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Women's football has its own pool and money. Arguments become about a sourced number, not a gut score.                                                                                                                                                                                                                                                                  |
| Sport granularity | Sport level only; the discipline is a display label                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Talent flows to an event (sprint, pole vault) from the same athletics pool. The within-discipline comparison is what the athlete scores capture.                                                                                                                                                                                                                        |
| Countries         | IOC codes (`data/countries.json`), plus football home nations if needed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Cover historical states (URS, GDR, TCH, YUG) that ISO 3166-1 lacks.                                                                                                                                                                                                                                                                                                     |
| Images            | Wikimedia Commons only (Wikidata P18 or a manual override), **downloaded, cropped and self-hosted**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Commons images are freely licensed; Wikipedia lead images are often non-free. Self-hosting avoids leaking visitor IPs to a third party (GDPR), avoids depending on Wikimedia's URLs and thumbnail rules, and allows square face crops. See "Images" below.                                                                                                              |
| Weight sliders    | Weights are relative (0 disables a factor); the sport factors scale the athlete score                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Simple, explainable, and "turn off money" is just weight 0.                                                                                                                                                                                                                                                                                                             |
| State in URL      | Slider/toggle state is encoded in query params                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Shareable custom rankings without any backend.                                                                                                                                                                                                                                                                                                                          |
| Explanations      | **Computed, not hand-written**: the "why this rank" notes on the athlete page (`$lib/ranking/guidance.ts`), plus a hand-written lever-neutral `summary` and `story` per athlete                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | The ranking changes with every slider move, so fixed narratives would go stale. Computed text is always true for the current settings. Per-band texts on the ranking page ("ranks 1–25: strongest on reach…, mostly football…") were tried and removed (2026-12-11): the same few big sports dominated every band, so they said little. The table keeps its band lines. |
| P and B sliders   | **Two separate sliders** (player pool, global reach)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | They answer different objections: "few people play it" vs "only a few countries play it" (the Babe Ruth question). One slider would hide the second.                                                                                                                                                                                                                    |
| Finding athletes  | **Prompt-driven skills**, not hard-coded selection logic                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Claude does candidate discovery and research from specific prompts plus checkable lists (Wikidata, award lists). Scripts only fetch, validate and report.                                                                                                                                                                                                               |
| Target size       | **500 athletes**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Research a wider candidate pool (≈600–800) where needed; the model decides who makes the top 500.                                                                                                                                                                                                                                                                       |

## Scoring model

Implemented in `src/lib/model/` (pure functions, unit-tested). Research rules for every input:
`data/rubric.md`.

**Per sport × gender** (`data/sports.json`), raw values → scores (`sportScores.ts`):

| Raw value       | What                                                              | Score                                  |
| --------------- | ----------------------------------------------------------------- | -------------------------------------- |
| `practitioners` | Regular participants worldwide                                    | **P**: log scale, 100k → 0, 250M → 100 |
| `nations`       | Nations entering the latest world championship (incl. qualifying) | **B**: linear, 200 → 100               |
| `earnings`      | Competition income of about the 50th-best-paid athlete, USD/yr    | **E**: log scale, $20k → 0, $20M → 100 |

**Per athlete** (0–100, each with an en/sv rationale): `peak`, `longevity`, `fieldDepth`,
`culturalImpact`.

**Score** (`score.ts`):

```
D      = b·peak + (1−b)·longevity                      // b = peak/longevity balance
depth  = 1 − s_f·(1 − fieldDepth/100)                  // s_f = field-depth adjustment
P_eff  = P·depth,  B_eff = B·depth
h      = clamp((careerMid − 1960)/(1990 − 1960), 0, 1) // careerMid uses current year if active
h'     = 1 − s_e·(1 − h)                               // s_e = era correction
E_eff  = E_base + h'·(E − E_base)                      // E_base = median E over sport×gender rows
A      = stretch(weighted mean of D, C)                // stretch(x) = 100·((x−50)/50)², 0 below 50
S      = weighted mean of P_eff, B_eff, E_eff
k      = (wP + wB + wE) / Σ wᵢ                         // the sport factors' share of the weights
score  = A · (1 − k + k·S/100)
```

- **Era correction** (not "protection"): before TV money, money didn't concentrate talent, so a
  career's E is pulled toward the baseline. That lowers old athletes from today's rich sports
  (Babe Ruth, Pelé) and raises old athletes from poor ones (Nurmi). It never multiplies E down.
- **Field depth:** a thin historical field (segregation, few nations, amateur rules) discounts
  P and B. Default off, because it pushes against the era correction; visitors can switch it on.
- **Multiplicative, not additive** (changed at 500 athletes): the sport sets a ceiling instead
  of handing every athlete in it the same bonus. With a weighted mean, all 52 footballers got the
  same ~18-point lead over Bolt and filled the top 13 (Modrić #5, Bolt #54, Biles #349).
- **Stretch:** greatness is about outliers, so the athlete score is squared above 50. Power 2
  keeps the sport's reach meaningful; power 3 let darts' Phil Taylor into the top 25.
- **Money is 0 by default** (owner's call): almost nobody picks a sport as a child for the prize
  money, so E is a lever to pull, not part of the published ranking. The era correction only acts
  on E, so it has no effect at the default.
- **Peak scarcity** per sport × gender (rubric "Scarcity", `pnpm data:check --sport`): at most 2
  at 97+, and capped counts at 94+ and 90+. Independently researched files drifted to 332 of 500
  at 90+.
- **Defaults** (`settings.ts`): wD 50, wP 25, wB 25, wE 0, wC 0, b .85, era correction 1, field
  depth 0.

UI controls: weight sliders (D, P, B, E, C), peak/longevity balance, era correction, field depth.
Toggles: regional sports (the sport-level `regional` flag), gender, era, active/retired, sport
category.

Out of scope by rule: Paralympic/adaptive sports. Do not reintroduce the abandoned approaches in
`docs/methodology.md` (individual earnings, raw or era-adjusted). Weight 0 on E is still allowed
as a user choice.

### Calibration notes (phase 1, 22 anchors)

- Default top 5: Messi, Jordan, Pelé, Federer, Kipchoge. The last five are low-E, small-pool
  specialists (Karelin, Latynina, Biles, Bjørgen), as the methodology's tiers intend.
- `wE=0` lifts the Olympic sports (Phelps, Ledecky, Biles) and drops Brady, Gretzky and
  Hamilton to the bottom.
- `era=0` lifts Babe Ruth from #18 to #6, which confirms the correction works as intended.
- With only 22 elite anchors, D varies little (≈90–97), so the sport values dominate. Re-check
  the weights once the 500 spread D across 70–100.

## Repo layout

```
data/
  sports.json              sport × gender raw values (P/B/E inputs), names {en, sv}, category, regional
  countries.json           IOC code → {en, sv}
  athletes/<slug>.json     one file per athlete
  rubric.md                research contract: score bands, measurement definitions, anchors
docs/methodology.md        the ranking idea, abandoned approaches, current model summary
scripts/                   tsx: validate, rank, check, wikidata, enrich, report, update
src/lib/model/             schema (zod), sportScores, score, settings, validate (crossCheck)
agent/skills/              the research pipeline's skills (a Claude Code plugin)
src/                       SvelteKit app
pre-claude/                original material, gitignored (local only); candidate name list only
```

### Athlete file

The schema is `src/lib/model/schema.ts`. Example: `data/athletes/lionel-messi.json`. Fields:

- `id` (QID), `slug`, `name`, `sport`, optional `discipline` `{en, sv?}`
- `gender` (`m`/`f`), `countries` (IOC codes), `career` `{start, end | null}`
- `scores.{peak, longevity, fieldDepth, culturalImpact}` = `{value, rationale: {en, sv?}}`
- `achievements[]` = `{text: {en, sv?}, source}`: four to six career highlights, most significant first, each checked against
  Wikipedia (raised from two to four on 2026-12-08, for the athlete page; scores don't use them)
- `summary` `{en, sv?}`
- Athlete texts are written in English; `sv` is added by the translate step and the site falls
  back to English while it is missing. Sport and country names need both languages.
- `wikipedia` `{en, sv?}`, `researched` (date)
- Added in phase 3: `image`

```jsonc
"image": {
	"file": "Lionel_Messi_20180626.jpg",   // Commons filename (canonical); set by hand to override P18
	"override": false,                     // true = enrich must not replace `file`
	"author": "...",                       // plain text (Commons returns HTML)
	"authorUrl": "https://...",
	"license": "CC BY-SA 3.0",
	"licenseUrl": "https://...",
	"crop": { "x": 0.5, "y": 0.3 }         // optional focal point (0–1); default = sharp attention crop
}
```

## Images

- **Source:** Wikimedia Commons only. The default is the athlete's Wikidata P18. If that is missing
  or poor, the `research-athlete` skill may suggest a Commons file (e.g. from the person's Commons
  category). It sets `override: true`, which the owner reviews in the diff. Never agency, press or
  non-free images.
- **`pnpm data:enrich`:**
  - Resolves the file and fetches its licence metadata (Commons `imageinfo` / `extmetadata`).
  - Strips the author HTML to text.
  - Downloads the original and writes two WebP renditions with `sharp` to
    `static/photos/<slug>/`: a square thumbnail (~160px, for lists) and a ~480px portrait (for
    the athlete page).
  - Crops with sharp's attention strategy, unless the file sets a `crop` focal point.
  - Is idempotent: it skips athletes whose file and crop are unchanged.
- **Review:** `pnpm data:report` writes a local, uncommitted HTML contact sheet of all thumbnails,
  for spotting bad crops quickly.
- **Attribution:**
  - The athlete page shows "Photo: Author, licence, via Wikimedia Commons", with links.
  - A `/credits` page lists every image, which covers the list thumbnails.
  - The crops are derivatives and keep the source licence (share-alike).
- **Licensing in the repo:** code is MIT. `static/photos/**` is excluded, and each image keeps its
  own licence, as stated in `LICENSE`/README.
- **Fallback:** a neutral grey initials badge.
- **Crop:** `image.crop` if set; otherwise the upper third of upright photos (where the face
  almost always is), and sharp's attention strategy for landscape ones.
- **Size:** measured ~33 KB per athlete for both renditions (~16 MB at 500), committed. Only the WebP renditions are
  committed. Downloaded originals go to a gitignored cache (`.cache/images/`). `enrich` rewrites a
  rendition only when its source file or crop changes, and its encoder settings are fixed, so
  re-runs don't churn binaries into history. If size ever becomes an issue, move
  `static/photos/` to Git LFS.

## Research pipeline (phase 3)

**One command, zero human intervention:** `pnpm update-athletes`. Then the owner pushes and
deploys. The run never commits.

```
find → score missing sports → research → verify → calibrate → translate → photos → validate → summary
```

- **Skills are prompts, not selection code.** They live in `agent/skills/` (a Claude Code
  plugin): `find-athletes`, `research-athlete`, `verify-athlete`, `score-sport`,
  `calibrate-sport`, `translate`, and for one-off passes `write-story`, `verify-story`,
  `expand-achievements`, `rescore-longevity`. All of them treat `data/rubric.md` as the contract.
- **Career stories** (`story`, 120–200 words, shown as "Career" on the athlete page): written in
  our own words from the English Wikipedia article (facts only, never its sentences) by
  `write-story`, then fact-checked against the article by an independent `verify-story` run that
  corrects or removes anything unsupported (60% of the first 500 got at least one fix). Batches of
  2 with a 45-minute timeout; `research/verified-stories.json` tracks what has been checked, and a
  rewrite clears it. New athletes get their story from `research-athlete`.
- **Fast by design:** research and verify work in English only, from the model's own knowledge
  with one Wikipedia check, and drop a doubtful athlete rather than dig. Each call handles a batch
  of 5 athletes, and up to 8 calls run in parallel. A separate `translate` step adds the Swedish
  (batches of 5, Sonnet by default). Missing sports are scored in parallel, each into its own
  `research/sports/<id>-<g>.json` fragment that the orchestrator merges into `sports.json`.
- **Measured:** 20 new athletes in 13 min before the parallel sport and translate fixes. The fill
  to 500 is estimated at ~1.5 h; a routine update at 10–15 min.
- **Claude Code on the subscription, never the API.** Each step is one
  `claude -p "/top-athletes:<skill> …"` run, set up as in msvens/mreviewer:
  - `--restricted` + a per-run `--settings` file, so no user/project settings or CLAUDE.md apply
  - `--plugin-dir agent`
  - `dontAsk`: anything not allowed is denied
  - `ANTHROPIC_*` stripped from the environment; any run whose init event reports an API key is
    stopped
  - allowed: Read/Glob/Grep, WebSearch/WebFetch, `pnpm data:*`, and edits only under `data/` and
    `research/`
- **Quality without human review:**
  - deterministic checks: `pnpm data:check --network` checks identity against Wikidata, that an
    English Wikipedia article exists, the summary rules, translations, and dead sources
  - an independent `verify-athlete` pass that fixes or rejects each new file
  - a per-sport `calibrate-sport` consistency pass that keeps the anchors fixed
- **Resumable:** the state is in `research/` (gitignored: `queue.json`, `rejected.json`,
  `log.jsonl`, `runs/`). An interrupted run continues where it stopped. Rejected names are never
  proposed again.
- **Options:** `--target 500`, `--limit n`, `--concurrency 8`, `--refresh-active` (re-research
  active athletes after six months), `--write-stories`, `--verify-stories`, `--only <slug,…>`,
  `--no-find`, `--model`, `--translate-model sonnet`,
  `--dry-run`.
- **Scripts:**
  - `data:wikidata` (lookup with IOC codes and a slug)
  - `data:check` (per-athlete checks; tolerates other runs' half-written files)
  - `data:enrich` (photos)
  - `data:report` (coverage and the contact sheet)
  - `data:validate`, `data:rank`
- **Countries:** `data/countries.json` holds every IOC code (en/sv) plus the football home nations.
  Skills never edit it, because research runs in parallel.

## Ideas (axes and features not adopted yet)

The owner wants new criteria raised proactively. Add them here with a one-line case.

- **Ranks per decade**: rank athletes by how good they were _during_ a decade, not by their
  whole career. Needs year-by-year (or per-era) scores we don't have yet; the decade pages say so.

- **Physical demand** (sport-level, optional slider): decathlon high, shooting/golf/F1 lower.
  Turns the "is it a sport" argument into a user choice.
- **Multi-sport versatility**: a bonus for athletes elite in more than one sport (Jim Thorpe,
  Babe Didrikson Zaharias, Bo Jackson).

## Athlete text

- **Written texts are lever-neutral** (decided 2026-12-07): `summary` says what the athlete did
  against their rivals and where that puts them among the sport's all-time greats; never the
  sport's pool, reach or money. Anything that depends on the sliders would be wrong for some
  settings. Rules in `data/rubric.md` "Summary"; `data:check` flags sport-factor words.
- **The athlete page computes the rest** from the visitor's settings: the sport's multiplier, which
  factors count (others greyed out), and the rank at the visitor's settings next to the default.
- **"Why this rank"** notes are generated too (`$lib/ranking/guidance.ts`): dominance held down by a
  small sport, a short career, an icon, a rich sport. Each points to a preset that ranks the
  athlete clearly higher, never to one that would lower them (decided 2026-12-08). The notes lead
  with the preset that ranks the athlete highest, named as a fact when no note explains it, and
  the rest follow by how much their preset lifts (decided 2026-12-09), and "Rank by preset" lists the athlete's rank under every preset.
- **Multi-event sports** (`multiEvent` in `sports.json`: athletics, swimming, boxing…) have wider
  peak caps, so the best ever in each event can sit at 90–95 (decided 2026-12-08).
- **Longevity is relative to the sport's normal elite career** (rubric "Longevity"), and
  `data:check --sport` keeps each sport × gender with 6+ athletes at an average of 80–88, so long-
  career sports (cricket, baseball) don't get a free lift over short-career ones (swimming)
  (decided 2026-12-08).

## Open questions

- **Recheck the research with a stronger model.** Runs now log their model (`research/log.jsonl`,
  run summary). If research, verify or calibrate ran on a weaker model than the best available
  (or a stronger one comes out), recheck: recalibrate every sport (~51 runs, judgement
  consistency), re-verify the top 100–200 (~20–40 runs, facts where visitors look), or re-verify
  all 500 (~100 runs). Needs a `--model` for the recheck and a way to pick athletes. Translation
  stays on Sonnet.

- **Revisit peak vs longevity.** The owner's ideal is a 50/50 default: staying at the top should
  count as much as how high the top was. Today longevity is judged too unevenly for that: a
  quarter of the weight already let Kipchoge (peak 96, longevity 96) pass Bolt (99, 86), whose 86
  is low next to his own rationale ("long for a sprinter"). So the default is 85% peak (decided
  2026-12-08), and longevity is relative to each sport's normal career with a balance check
  (rubric "Longevity"). Raise longevity's weight only once its values are consistent enough to
  carry it, and fix outliers through the rubric or a re-score, never by hand-tuning athletes.

- The era correction works within a sport, so Pelé (#7) lands below Cruyff and football holds 5 of
  the top 7. Revisit once the 500 exist.
- Peaks cluster high (6 of 9 athletics athletes at 95+). Watch whether verify/calibrate spread them.

- Target mix for 500 (gender balance, max per sport?). Decide before the bulk run (phase 4).
- Most sport values are still `estimate`. They get sourced in phase 4, and the defaults get
  re-checked afterwards.
