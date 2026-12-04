# top-athletes

Who are the greatest athletes of all time? This site ranks them with an open, multi-factor model:
how dominant each athlete was, how many people play their sport, how many countries compete in
it, and how much money the sport offers to pull talent in, with a correction for athletes from
before the TV-money era. Every factor can be re-weighted or switched off, and the ranking updates
instantly. Available in English and Swedish.

Status: early development. See [PLAN.md](PLAN.md) for the roadmap and
[docs/methodology.md](docs/methodology.md) for the model.

## Stack

- **Framework:** SvelteKit 2 + Svelte 5 (runes), TypeScript, fully prerendered with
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
pnpm data:report                   # coverage, missing photos, contact sheet
```

The run uses your Claude subscription through the `claude` CLI (an API key in the environment is
ignored on purpose). It leaves its changes in the working tree; review them with `git diff` and
`pnpm data:rank`, then commit, push and deploy.

## Licence

The code is MIT-licensed (see [LICENSE](LICENSE)). Athlete images in `static/athletes/` are **not**
covered by the MIT licence. Each comes from Wikimedia Commons under its own licence (shown with
the image and on the site's credits page), and cropped versions keep that licence.
