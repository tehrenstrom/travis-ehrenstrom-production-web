# Updating the production site (tebmusic.com)

A runbook for whoever changes this site next, person or agent. It records how changes
actually reach production, which is not obvious from the code alone. Last checked
December 2026. If something here no longer matches the repo, trust the repo and fix this file.

## What production is

| Piece | Where it lives | How it changes |
| --- | --- | --- |
| Site code | this repo, `main` | Vercel builds and deploys production on **every push to `main`** |
| Page copy, nav, forms | MongoDB, through Payload CMS | the admin at `/admin`, or a script (see "Changing page copy") |
| Images | Cloudflare R2 | uploaded through the admin |
| Show dates | Bandsintown API, artist id 2359898 | Travis adds dates on Bandsintown; the site refetches every 10 minutes |
| Mailing-list sign-ups | a Google Sheet, written by an Apps Script web app | `scripts/google-apps-script/` is the repo's copy of that script; the deployed one is updated by hand in Google |
| Content backup | `content-backup/*.json` in this repo | the "Content backup" GitHub Action, Mondays 09:17 UTC or on demand |

Secrets live in two places and nowhere in the repo: Vercel (the running site) and GitHub
Actions secrets `DATABASE_URL` and `PAYLOAD_SECRET` (the backup, and any one-off content job).

## House rules

- Travis reviews and merges. Open a pull request against `main`; do not push to `main` and do
  not merge unless he says so for that pull request. Merges are squash merges.
- Change only what was asked. Where exact text is given, use it exactly. Never add text that
  describes the music or its sound.
- **Never submit a real mailing-list sign-up or contact form on production to test something.**
  Sign-ups go to the live sheet; contact forms send email. Use the local setup below, or
  intercept the request in a browser test and check its body without letting it through.
- This repo is public. Nothing with visitors' personal details belongs in it (this is why the
  backup leaves out form submissions).
- Find the real source of a thing before changing it. Much of the copy is in the database, and
  a string in `scripts/` or `src/endpoints/seed/` is often a copy that the live site never reads.

## Where things live

- **Page copy** for `/`, `/about`, `/contact`, `/booking`, `/booking/solo`, `/booking/teb`,
  `/house-concerts`, `/mailing-list`: the `pages` collection in the database.
  `scripts/simplify-content.ts` is the repo's record of that copy (`REWRITES`, keyed by page
  slug such as `booking-solo`). Editing that file changes nothing until the script is run
  against production.
- **Blocks** that render the copy: `src/blocks/*` (for example the Details rows on the press
  kits are `src/blocks/FastFacts`). A schema change there needs `pnpm generate:types`.
- **Footer links**: hard-coded in `src/Footer/Component.tsx`. **Header nav**: the `header`
  global in the database.
- **Shows list** (home page and `/shows`): `src/components/BandsintownCalendar.tsx` fetches,
  `BandsintownCalendarClient.tsx` splits upcoming from past and formats dates,
  `src/utilities/showDates.ts` holds the date rules (Pacific calendar date; Bandsintown times
  are venue-local with no time zone, so never run them through `Date.parse` to compare).
- **Mailing-list form**: `src/components/CaptureForm` posts to
  `src/app/(frontend)/mailing-list/subscribe/route.ts`, which forwards to the sheet webhook.
  The `?src=` tag is validated in `src/utilities/mailingListSource.ts`.

## Changing code

1. Branch from the latest `main`, make the change, and check it:
   `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm run test:int`, `pnpm run build`, and the page
   itself in a browser (see "Checking locally").
2. Open a pull request. Say what changed per file, what was verified and how, and what could
   not be verified.
3. After the merge, Vercel deploys production in about two minutes. Confirm it rather than
   assume it:

   ```bash
   gh api "repos/tehrenstrom/travis-ehrenstrom-production-web/deployments?per_page=5" \
     --jq '.[] | "\(.id) \(.environment) \(.sha[0:7]) \(.created_at)"'
   ```

   ```bash
   gh api "repos/tehrenstrom/travis-ehrenstrom-production-web/deployments/<id>/statuses" \
     --jq '.[] | "\(.state) \(.description)"'
   ```

   GitHub records the deployment when Vercel finishes, so no row yet means still building.
   Look at the `Production` row; `Preview` rows fail for a known reason (see below).
4. Smoke test production (see below).

## Changing page copy

Small edits are simplest in the admin at `/admin`: saving there revalidates the page at once.

For a change that should be reviewed, repeatable and recorded in the repo, edit the page's
entry in `scripts/simplify-content.ts` and run the script against production:

```bash
pnpm simplify:content --only contact            # dry run: prints the change, writes nothing
```

```bash
pnpm simplify:content --only contact --apply    # saves a snapshot to tmp/, then writes
```

`--only` takes page slugs and leaves the forms and the nav alone. Without it the script also
rewrites form button labels and the header nav, so use `--only` unless that is the intent.

Agents have no production database credentials, and should not ask for them. Run the script
in GitHub Actions instead, where the secrets already are. This has been done several times:

1. Put the copy change on your branch and check the dry run locally (see "Checking locally").
2. Add a temporary workflow to the **same branch** as `.github/workflows/simplify-content.yml`
   (template below) with `APPLY: 'false'` and push. Read the run's log: the dry run must show
   exactly the intended change and nothing else.
3. With Travis's go-ahead to write to production, change `APPLY` to `'true'` and push. The run
   uploads the pre-change snapshot as an artifact (kept 90 days) and then writes.
4. Delete the workflow file from the branch and push. It must never reach `main`.
5. The script cannot revalidate pages, so the new copy shows only after the next production
   deploy. Either merge the pull request (its deploy picks the copy up) or run the Content
   backup, whose commit to `main` triggers a deploy.
6. Run the Content backup so `content-backup/` matches the database, then check the page.

```yaml
name: Simplify content (one-off)

# Temporary: runs scripts/simplify-content.ts against the production CMS, using the
# same secrets as the content backup. Removed from the branch before it is merged.
# APPLY 'false' prints a dry run; 'true' saves a snapshot artifact, then writes.

on:
  push:
    branches: [your-branch-name]
    paths: ['.github/workflows/simplify-content.yml']

permissions:
  contents: read

concurrency:
  group: simplify-content
  cancel-in-progress: false

env:
  APPLY: 'false'
  ONLY: contact

jobs:
  rewrite:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: 10
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - name: Rewrite content
        run: |
          if [ "$APPLY" = "true" ]; then pnpm simplify:content --only "$ONLY" --apply; else pnpm simplify:content --only "$ONLY"; fi
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
          PAYLOAD_SECRET: ${{ secrets.PAYLOAD_SECRET }}
      - name: Keep snapshot
        if: env.APPLY == 'true'
        uses: actions/upload-artifact@v4
        with:
          name: simplify-content-snapshot
          path: tmp/simplify-content-snapshot-*.json
          retention-days: 90
```

To read a run from the command line:

```bash
gh api "repos/tehrenstrom/travis-ehrenstrom-production-web/actions/runs?per_page=5" \
  --jq '.workflow_runs[] | "\(.id) \(.name) \(.status) \(.conclusion) \(.head_sha[0:7])"'
```

To confirm what production now holds, read the page from the public API:

```bash
curl -s "https://tebmusic.com/api/pages?where[slug][equals]=contact&depth=0"
```

## Content backup

`.github/workflows/content-backup.yml` runs `pnpm export:content`, which writes every content
collection and the header and footer to `content-backup/` and commits if anything changed.
That commit lands on `main`, so it also triggers a production deploy.

Run it on demand after any database change:

```bash
gh api -X POST \
  repos/tehrenstrom/travis-ehrenstrom-production-web/actions/workflows/content-backup.yml/dispatches \
  -f ref=main
```

Left out on purpose, because the repo is public: `form-submissions` (names, emails, messages)
and `users`. They exist only in the database.

So a database rebuilt from the backup has no users, and its `/admin` lets whoever visits first
create the first admin account. This is the likely reason production had no users from the
June 2026 rebuild until December 2026. After any restore or move to a new database, Travis
creates his admin user before anything else; then run the admin check in the smoke test below.

If a scheduled run fails without starting, read the run's annotations. In December 2026 one
failed with "account is locked due to a billing issue", which only the account owner can fix.

## Checking locally

There is no shared staging site, so check changes against a throwaway local database. Nothing
below touches production, and none of it needs a production secret.

```bash
# 1. A scratch MongoDB, installed outside the repo (no new dependency in package.json)
mkdir -p /tmp/teb-mongo && cd /tmp/teb-mongo && npm init -y && npm i mongodb-memory-server
cat > start.mjs <<'EOF'
import { MongoMemoryServer } from 'mongodb-memory-server'
const m = await MongoMemoryServer.create({ instance: { port: 27018, dbName: 'teb' } })
console.log('URI', m.getUri())
setInterval(() => {}, 1 << 30)
EOF
node start.mjs &
```

```bash
# 2. In the repo: local settings, the backup's content, and a stand-in for the sheet
export DATABASE_URL=mongodb://127.0.0.1:27018/teb PAYLOAD_SECRET=localsecret
export NEXT_PUBLIC_SERVER_URL=http://localhost:3000
export GOOGLE_SHEETS_WEBHOOK_URL=http://127.0.0.1:4010 GOOGLE_SHEETS_WEBHOOK_SECRET=CHANGE_ME
export BANDSINTOWN_APP_ID=js_tebmusic.com
pnpm exec tsx scripts/local/import-content-backup.ts
node scripts/local/fake-sheet-webhook.mjs &
```

```bash
# 3. Build and run the way production does
rm -rf .next && pnpm run build && pnpm start
```

Things that cost time before:

- `BANDSINTOWN_APP_ID` must be `js_tebmusic.com` locally. The default, `js_localhost`, gets an
  empty list from Bandsintown and the shows section renders nothing.
- Behind a proxy, Node's `fetch` needs `NODE_USE_ENV_PROXY=1` or the Bandsintown request fails.
- Keep `NEXT_PUBLIC_SERVER_URL` on localhost. Pointing it at production would send test
  sign-ups to the real route.
- The import skips images and takes new ids. `pnpm seed:redesign` does not work on an empty
  database; use the import.
- `pnpm simplify:content --only <slug>` works against this local database too, which is the
  way to see a copy change rendered before it goes anywhere near production.
- A stale `.next` gives misleading results after the database changes. Rebuild.
- `pnpm run test:e2e` needs the browser version that the repo's Playwright pins. If the
  machine has a different Chromium, run the suite with a temporary config that sets
  `executablePath`; do not commit it.
- To test anything date-dependent in a browser, fake the clock (Playwright's
  `page.clock.install`) rather than waiting for a show day.
- The fake sheet prints each appended row as JSON, so a sign-up can be followed from the form
  to the Source column.

## Smoke test on production

After every production deploy, in a real browser:

- The admin has an owner. This must print `{"initialized":true}`:

  ```bash
  curl -s https://www.tebmusic.com/api/users/init
  ```

  `false` means the `users` collection is empty and anyone who opens `/admin` can create the
  first admin account. Stop and tell Travis. Don't judge this from `/admin`'s status code: it
  answers 200 either way, and the redirect to `/admin/create-first-user` happens inside the page.
- `/`, `/shows`, `/about`, `/music`, `/contact`, `/booking`, `/booking/solo`, `/booking/teb`,
  `/house-concerts`, `/mailing-list` load with status 200 and no console errors.
- The shows lists on `/` and `/shows` have upcoming shows with times and ticket links. Only
  `/shows` has "Past shows" below; the home page's Shows block (in the CMS) has past shows
  turned off and shows the next 4.
- The thing that changed is visible on the page it touches.
- For the mailing-list form: fill it in, **intercept** the POST to `/mailing-list/subscribe`,
  check the body, and abort the request. Do not let it through.

## Vercel preview deployments fail, on purpose for now

Every push to a branch gets a Vercel **Preview** deployment, and every one has failed since
June 10, 2026. The red "Vercel" check on a pull request is expected and says nothing about
the change. Do not try to fix it in code.

The cause, confirmed from Vercel's build log in December 2026: the project's Preview
`DATABASE_URL` still points at the MongoDB cluster that was lost in June 2026. Production's
was replaced on June 10; Preview's was not. The build compiles, then fails about a minute and
a half in with `cannot connect to MongoDB ... querySrv ENOTFOUND` and
`Failed to collect page data for /[slug]`, because the static pages read the database at
build time. A local build with an unreachable `DATABASE_URL` fails the same way.

Travis was asked and chose to leave it like this rather than point previews at the production
database (a preview would run unmerged code with a live connection to production data). If
that changes, the fix is one setting in Vercel, Project → Settings → Environment Variables:
give `DATABASE_URL` for Preview a working database. Until then:

- Judge a change by the local build and checks above, not by the preview.
- **Production** deployments are the ones that matter. Check them as shown in "Changing code".
- The Preview environment also has no mailing-list webhook settings, so sign-ups would not
  work there even with a database.

## Known gaps

- **bandsintown.com blocks automated requests** (Cloudflare check). The artist page cannot be
  confirmed from a script; confirm ids through `rest.bandsintown.com` and ask Travis to click.
- **elasticstage.com blocks automated requests too** (a Cloudflare check, December 2026), from
  this sandbox and from GitHub's runners alike. Ask Travis to click vinyl links to confirm them.
- **The deployed Apps Script and the live sheet cannot be seen from the repo.** Changes to
  `scripts/google-apps-script/MailingList.gs` do nothing until Travis pastes them into Google
  and redeploys the web app.
- **Old backups in git history** still contain one contact-form submission from November 2026
  (commit `2caad8c` onward, removed from the tree in December 2026).
