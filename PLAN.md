# Plan: top-athletes

A public, bilingual (en/sv) web app that ranks the greatest athletes of all time with a
multi-factor model, where visitors can re-weight (or switch off) each factor and watch the ranking
change. Source material: `pre-claude/` (methodology spec + three LLM-generated datasets).

This file is the source of truth for decisions and progress. Tick boxes as phases complete.

## Status

| Phase | Scope                                                   | State |
| ----- | ------------------------------------------------------- | ----- |
| 0     | Repo + scaffold + tooling                               | ✅    |
| 1     | Data foundations: schema, sports table, rubric          | ⬜    |
| 2     | Research tooling (Claude Code skills + scripts)         | ⬜    |
| 3     | Calibration run (~20 anchor athletes), then grow to 500 | ⬜    |
| 4     | Public app: scoring engine, ranking UI, athlete pages   | ⬜    |
| 5     | Polish + production build handed over for hosting       | ⬜    |

## Decisions

| Concern        | Decision                                                                                            | Why                                                                                                                                                                                                                                                        |
| -------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Stack          | SvelteKit 2, Svelte 5 (runes forced), Tailwind v4, Vitest, pnpm, TS 6                               | Same as `chess` / `mphotos-svelte` / `cv`.                                                                                                                                                                                                                 |
| Data store     | **Files in git** (`data/`), no database                                                             | The site never writes at runtime. Git gives diffable, reviewable history of every scoring change, which matters for a contested ranking in a public repo. Claude Code works natively on files.                                                             |
| Editing        | **Only via the repo** (Claude Code skills, scripts, hand edits, PRs). No admin UI                   | An editor would be a second write path to keep in sync. Repo-only means one source of truth.                                                                                                                                                               |
| Rendering      | `adapter-static`, **prerendered** pages (not a client-only SPA like `chess`)                        | Data is known at build time; prerendering gives real HTML per athlete for search engines. Ranking with custom weights is recomputed client-side (500 rows is instant).                                                                                     |
| Hosting        | Owner's own servers (static files behind nginx)                                                     | Out of scope for this repo beyond producing `build/`.                                                                                                                                                                                                      |
| Languages      | en + sv from day one; **URL-prefixed** (`/en/...`, `/sv/...`), `/` redirects                        | Each language is prerendered as its own pages so both are indexable and there's no language flash. UI strings in `$lib/translations.ts`; data has `{ en, sv }` text fields.                                                                                |
| Identity       | Wikidata QID is the athlete's unique key                                                            | Kills duplicates (the pre-claude data had 56 exact + fuzzy dupes) and links to structured facts.                                                                                                                                                           |
| Images         | Wikimedia Commons only (Wikidata P18 or a manual override), **downloaded, cropped and self-hosted** | Commons images are freely licensed; Wikipedia lead images are often non-free. Self-hosting avoids leaking visitor IPs to a third party (GDPR), avoids depending on Wikimedia's URLs and thumbnail rules, and allows square face crops. See "Images" below. |
| Weight sliders | Weights are relative (0 disables a factor); score = weighted mean                                   | Simple, explainable, and "turn off money" is just weight 0.                                                                                                                                                                                                |
| State in URL   | Slider/toggle state is encoded in query params                                                      | Shareable custom rankings without any backend.                                                                                                                                                                                                             |

## Scoring model

Per-athlete: **D** (dominance, 0–100) from research against `data/rubric.md`.
Per-sport (in `data/sports.json`, never per athlete): **P** (practitioner pool), **B** (country
breadth), **E** (economic pull), each 0–100 with sources.

```
score = (wD·D + wP·P + wB·B + wE·E_eff) / (wD + wP + wB + wE)
E_eff = h·E + (1 − h)·E_baseline
h     = eraFactor(careerMidpoint) scaled by the era slider   // 0 ≈ pre-1960, 1 ≈ post-1985
```

The era correction pulls old-era E toward a baseline instead of multiplying it down. The
pre-claude data's multiplier would have _lowered_ Pelé's score, the opposite of the intent. The
exact curve and baseline get settled during calibration (phase 3).

UI controls (from the methodology): sliders for D, P+B (or separate), E, era protection; toggles
for regional leagues (sport-level `regional` flag), era, active/retired, gender, sport category.

Out of scope by rule: Paralympic/adaptive sports. Do not reintroduce the abandoned approaches in
`docs/methodology.md` (individual earnings, raw or era-adjusted; zero money component as the
_only_ model). Weight 0 on E is still allowed as a user choice.

## Repo layout (target)

```
data/
  sports.json              one row per sport: P, B, E, category, regional, names {en, sv}, sources
  athletes/<slug>.json     one file per athlete (schema below)
  rubric.md                dominance rubric + calibration anchors
docs/methodology.md        from pre-claude, kept current
scripts/                   tsx: validate, enrich (Wikidata), report
.claude/skills/            find-athletes, research-athlete, score-sport
src/                       SvelteKit app
pre-claude/                original material, gitignored (local only); candidate name list only
```

### Athlete file (draft)

```jsonc
{
	"id": "Q615", // Wikidata QID
	"slug": "lionel-messi",
	"name": "Lionel Messi",
	"sport": "football", // key into sports.json
	"gender": "m",
	"countries": ["AR"],
	"career": { "start": 2004, "end": null }, // null = active
	"dominance": 98,
	"dominanceRationale": { "en": "...", "sv": "..." },
	"achievements": [{ "text": { "en": "...", "sv": "..." }, "source": "https://..." }],
	"image": {
		"file": "Lionel_Messi_20180626.jpg", // Commons filename (canonical); set by hand to override P18
		"override": false, // true = enrich must not replace `file`
		"author": "...", // plain text (Commons returns HTML)
		"authorUrl": "https://...",
		"license": "CC BY-SA 3.0",
		"licenseUrl": "https://...",
		"crop": { "x": 0.5, "y": 0.3 } // optional focal point (0–1); default = sharp attention crop
	},
	"wikipedia": { "en": "Lionel_Messi", "sv": "Lionel_Messi" },
	"researched": "2026-12-04"
}
```

Validated with zod in `scripts/validate.ts`. The same schema types the app.

## Images

- **Source:** Wikimedia Commons only. The default is the athlete's Wikidata P18. If that is missing
  or poor, the `research-athlete` skill may suggest a Commons file (e.g. from the person's Commons
  category). It sets `override: true`, which the owner reviews in the diff. Never agency, press or
  non-free images.
- **`pnpm data:enrich`:**
  - Resolves the file and fetches its licence metadata (Commons `imageinfo` / `extmetadata`).
  - Strips the author HTML to text.
  - Downloads the original and writes two WebP renditions with `sharp` to
    `static/athletes/<slug>/`: a square thumbnail (~160px, for lists) and a ~480px portrait (for
    the athlete page).
  - Crops with sharp's attention strategy, unless the file sets a `crop` focal point.
  - Is idempotent: it skips athletes whose file and crop are unchanged.
- **Review:** `pnpm data:report` writes a local, uncommitted HTML contact sheet of all thumbnails,
  for spotting bad crops quickly.
- **Attribution:**
  - The athlete page shows "Photo: Author, licence, via Wikimedia Commons", with links.
  - A `/credits` page lists every image, which covers the list thumbnails.
  - The crops are derivatives and keep the source licence (share-alike).
- **Licensing in the repo:** code is MIT. `static/athletes/**` is excluded, and each image keeps its
  own licence, as stated in `LICENSE`/README.
- **Fallback:** an initials badge in the sport's colour.
- **Size:** ~50–70 KB per athlete (~35 MB at 500, ~70 MB at 1000), committed. Only the WebP
  renditions are committed. Downloaded originals go to a gitignored cache (`.cache/images/`).
  `enrich` rewrites a rendition only when its source file or crop changes, and its encoder settings
  are fixed, so re-runs don't churn binaries into history. If size ever becomes an issue, move
  `static/athletes/` to Git LFS.

## Research tooling (phase 2)

All offline, run by the owner. Nothing agent-like ships in the app.

- **Claude Code skills** (`.claude/skills/`):
  - `find-athletes <sport|era|gap>`: proposes candidates not already in `data/athletes/`.
  - `research-athlete <name>`: resolves the QID and writes the athlete file. Includes achievements
    with sources and a dominance score with rationale per the rubric, in both languages.
  - `score-sport <sport>`: sets P/B/E with sources.
  - Bulk runs: the same skills headless (`claude -p`) in batches.
- **Deterministic scripts** (`pnpm data:*`):
  - `validate`: checks the schema, duplicate QIDs/slugs and unknown sports.
  - `enrich`: fetches the Wikidata image, licence and author, downloads and crops the images,
    and records the sv/en Wikipedia titles (see Images).
  - `report`: shows coverage by sport, gender and era, the score distribution per sport, the
    athletes missing images, and the image contact sheet.
- Publish = commit → push → owner's deploy.

## Open questions

- Do P and B get one combined slider or two? Decide when building the UI.
- Era curve breakpoints and E baseline. Decide in calibration.
- Target mix for 500 (gender balance, max per sport?). Decide before the bulk run.
