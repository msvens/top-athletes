# Deploying Top Athletes

What this app needs to run. It says nothing about any particular server: put it wherever a Node
process, a Postgres database and a reverse proxy are available.

## What runs

- **A Node server** (`adapter-node`), started with `pnpm start` (`node --env-file-if-exists=.env build`).
  The pages are still a client-side app: the server sends the same shell for every page, plus the
  static files. Only sign-in (`/api/auth/*`), `/api/*`, `/account` and `/admin` need it to think.
- **A Postgres database** (16 or later) for users, sessions and feedback. The athletes, sports and
  photos are files in the build, never in the database.

## Requirements

- Node 24 or later, pnpm 11.
- A Postgres database and a user that owns it, reachable through `DATABASE_URL`.
- A Google Cloud project (see below).

## Environment

All variables are declared and validated in `src/env.ts`; `.env.example` explains each one.
`pnpm start` reads `.env` in the working directory if it exists, otherwise the process environment.

| Variable                                                                                         | Required | What                                                                                   |
| ------------------------------------------------------------------------------------------------ | -------- | -------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                                                                   | yes      | Postgres connection string                                                             |
| `BETTER_AUTH_SECRET`                                                                             | yes      | ≥ 32 characters: `openssl rand -base64 32`                                             |
| `BETTER_AUTH_URL`                                                                                | yes      | The public origin, e.g. `https://example.org`                                          |
| `ORIGIN`                                                                                         | yes      | The same public origin (adapter-node; form posts are checked against it)               |
| `PORT`                                                                                           | no       | Port to listen on (default 3000)                                                       |
| `GOOGLE_CLIENT_ID`                                                                               | yes      | Google OAuth client                                                                    |
| `GOOGLE_CLIENT_SECRET`                                                                           | yes      | Google OAuth client secret                                                             |
| `ADMIN_GOOGLE_ID`                                                                                | yes      | The admin's Google account ID (`pnpm admin:google-id <email>`)                         |
| `EMAIL_SIGNIN`                                                                                   | no       | `on` offers sign-in with an emailed code (default `off`; see the email sender section) |
| The Gmail account that sends sign-in codes isn't configured here: the admin connects it in       |
| `/admin/mail` (below). Until then the server starts fine, but codes are only written to its log. |

## Steps

On every deploy:

```sh
pnpm install --frozen-lockfile
pnpm build          # also exports the athlete data into the build
pnpm db:migrate     # applies new migrations; safe to run every time
pnpm start          # or the same command under a process manager
```

Migrations never run on server start; `pnpm db:migrate` is the only thing that changes the
schema. It needs `DATABASE_URL` too.

## Reverse proxy

Forward every request to `PORT` and set these headers (nginx syntax):

```nginx
proxy_set_header Host              $host;
proxy_set_header X-Real-IP         $remote_addr;   # rate limits per visitor
proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
proxy_set_header X-Forwarded-Proto $scheme;
```

`X-Real-IP` must be set by the proxy (it replaces whatever the client sent): sign-in is rate
limited per address, and the server trusts this header for it.

Optional: serve `/data/`, `/photos/` and `/_app/immutable/` straight from `build/client/` for
speed. Everything under `/_app/immutable/` can be cached forever.

## Google Cloud (one time)

1. A project for the site, then **Google Auth Platform** (the OAuth consent screen):
   - Branding: the app name visitors see ("Top Athletes") and a support email.
   - Audience: External. While it is in "Testing", only the listed test users can sign in: add
     your own account to start with, and **publish the app** when visitors should be able to.
   - Data access: `openid`, `email`, `profile` and `gmail.send`.
2. Enable the **Gmail API** for the project.
3. Clients → create a client of type "Web application". Authorized redirect URIs, for every origin
   the app runs on (local dev, a local production build, the public site):
   - `<origin>/api/auth/callback/google` (sign-in)
   - `<origin>/admin/gmail/callback` (connecting the sender)

   Put its ID and secret in `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

## The email sender (one time, in the admin)

1. Create (or pick) a Gmail account for the site to send from.
2. Signed in as the admin, open `/admin/mail` → "Connect a Gmail account", and choose the sender
   account at Google. Allow "send email". Google sends you back to the site, which stores the
   account and its refresh token (encrypted with a key derived from `BETTER_AUTH_SECRET`).
3. "Send a test email to me" checks it end to end.

Sign-in with an emailed code stays hidden until `EMAIL_SIGNIN=on`. Turn it on once the app is
published ("In production") and the sender is connected: while it is in "Testing", the sender's
token expires after 7 days and codes would quietly stop arriving. Google sign-in works for everyone
meanwhile.

If sending ever fails (the log says "Reconnect the sender in /admin/mail"), click Reconnect there.
Changing `BETTER_AUTH_SECRET` also means reconnecting, since the stored token can't be decrypted.
While the consent screen is in "Testing", Google expires the token after 7 days: publish the app.

## The admin (one time)

1. Deploy with `ADMIN_GOOGLE_ID` set to any number (e.g. `1`): nobody is admin yet.
2. Sign in on the site with your Google account.
3. `pnpm admin:google-id you@gmail.com` (with the server's `DATABASE_URL`) prints the ID.
4. Set `ADMIN_GOOGLE_ID` to it and restart. `/admin` now opens for that Google account only.

The ID never goes into the repository.

## Development

- A local Postgres and a database for the app, e.g. `createdb top_athletes`.
- `cp .env.example .env`, fill in `BETTER_AUTH_SECRET` and placeholders for the Google variables.
- `pnpm db:migrate`, then `pnpm dev` (port 3005). `pnpm db:seed` adds fake users, votes and
  reports so the vote labels and the admin pages have something to show (local databases only;
  safe to run again). Sign-in codes are printed in the terminal.
- Opening the dev server through a local proxy instead (say on port 8063)? Set
  `BETTER_AUTH_URL` to the proxy's origin (`http://localhost:8063`): sign-in works only on that
  one address. The proxy must keep the port in the Host header (`proxy_set_header Host
$http_host;`), or the app sees `http://localhost` and refuses.
- The data scripts (`pnpm data:*`, `pnpm update-athletes`) don't use the database.
