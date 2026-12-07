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

- **Framework:** SvelteKit 2 + Svelte 5 (runes), TypeScript, a client-only SPA built with
  `adapter-static`
- **Styling:** Tailwind CSS v4
- **Data:** JSON files in this repo, with no database. Researched by an unattended Claude Code
  pipeline and validated by scripts.
- **Images:** Wikimedia Commons, self-hosted with attribution
- **Testing:** Vitest + Testing Library
- **CI:** GitHub Actions (type check, lint, test, build)

## Development

Requires Node 24 and pnpm 11.

```sh
pnpm install
pnpm dev        # http://localhost:3005
pnpm check      # type check + lint + test + build
pnpm build      # static site in build/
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

`pnpm build` writes a static SPA to `build/` (the data it fetches is in `build/data/`); serve it
with nginx, answering every path with the app:

```nginx
root /path/to/build;
location / { try_files $uri $uri/ /index.html; }
gzip on;
gzip_types text/css application/javascript application/json image/svg+xml application/xml;
location /_app/immutable/ { expires 1y; add_header Cache-Control "public, immutable"; }
```

Language and theme are browser preferences, so every URL is the same for every visitor.

## Licence

The code is MIT-licensed (see [LICENSE](LICENSE)). Athlete images in `static/athletes/` are **not**
covered by the MIT licence. Each comes from Wikimedia Commons under its own licence (shown with
the image and on the site's credits page), and cropped versions keep that licence.
