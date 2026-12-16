# top-athletes

Who are the greatest athletes of all time? This site ranks them with an open, multi-factor model:
how dominant each athlete was within their own sport, scaled by how many people play that sport
and in how many countries. Money and cultural impact are optional extras. Every factor can be
re-weighted or switched off, and the ranking updates instantly. Available in English and Swedish.

- **The ranking** (`/athletes`): 500 athletes in a table you can filter by gender, decade,
  country and sport. Your model settings are remembered in the browser.
- **Countries and decades:** every country and decade with its athletes, ranked.
- **Athlete pages:** every score with its reasoning, achievements with sources, photo credit.
- **Sport pages:** the raw numbers behind each sport, with sources, and its athletes.
- **How the ranking works:** every lever, its default and why (`/method`).

See [PLAN.md](PLAN.md) for decisions and what's next, and
[docs/methodology.md](docs/methodology.md) for the model.

## Stack

- **Framework:** SvelteKit 2 + Svelte 5 (runes), TypeScript. The pages are a client-only SPA,
  served by `adapter-node`
- **Accounts:** Better Auth (Google or an emailed code) and Postgres via Drizzle, only for
  visitors' feedback and its moderation
- **Styling:** Tailwind CSS v4
- **Data:** JSON files in this repo, never in the database. Researched by an unattended Claude
  Code pipeline and validated by scripts.
- **Images:** Wikimedia Commons, self-hosted with attribution
- **Testing:** Vitest + Testing Library
- **CI:** GitHub Actions (type check, lint, test, build)

## Development

Requires Node 24, pnpm 11 and a local Postgres.

```sh
pnpm install
createdb top_athletes
cp .env.example .env   # fill in BETTER_AUTH_SECRET and placeholders, see the comments
pnpm db:migrate
pnpm db:seed     # optional: fake users, votes and reports to look at
pnpm dev        # http://localhost:3005; sign-in codes are printed in this terminal
pnpm check      # type check + lint + test + build (tests use an in-memory Postgres)
```

## Updating the data

Athletes are researched by Claude Code, unattended, with the skills in `agent/skills/`:

```sh
pnpm update-athletes --dry-run     # what would happen
pnpm update-athletes --limit 10    # research up to 10 new athletes
pnpm update-athletes               # fill up to 500 (~1.5 h the first time)
pnpm update-athletes --refresh-active   # re-research athletes still competing
pnpm update-athletes --recheck     # send athletes failing a check back to the verifier
pnpm update-athletes --source-sports    # re-research every sport's values (resumable)
pnpm data:report                   # coverage, missing photos, contact sheet
```

Keep the Mac awake with the lid open: a sleeping machine stalls every Claude run. The pipeline
stops cleanly after three empty runs or at a usage limit, and the same command resumes it.

The run uses your Claude subscription through the `claude` CLI (an API key in the environment is
ignored on purpose). It leaves its changes in the working tree; review them with `git diff` and
`pnpm data:rank`, then commit, push and deploy.

## Deploying

A Node server plus a Postgres database; [DEPLOY.md](DEPLOY.md) lists everything it needs (environment,
migrations, reverse proxy, the one-time Google setup).

Language and theme are browser preferences, so every URL is the same for every visitor.

## Licence

The code is MIT-licensed (see [LICENSE](LICENSE)). Athlete images in `static/photos/` are **not**
covered by the MIT licence. Each comes from Wikimedia Commons under its own licence (shown with
the image and on the site's credits page), and cropped versions keep that licence.
