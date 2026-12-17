# Moosense

A daily game: **vote** on today's opinion questions, then **predict** what % of players picked an answer on yesterday's questions. Scored out of 500.

Next.js 16 (App Router, server actions) · Postgres via Drizzle ORM · Neon in production, local Postgres in development.

## How it works

- Questions with `vote_date = D` are voted on day D and predicted on day D+1.
- Each question has `seed_counts` (~40 fake votes following a plausible split) so early rounds have a crowd; real votes quickly outweigh them.
- Players are anonymous: a random UUID in the httpOnly `cg_pid` cookie. One vote per player per question (DB unique constraint).
- Results are only computed and returned when predictions are submitted, then frozen in `plays`.

Key files: `src/db/schema.ts`, `src/lib/game.server.ts`, `src/app/actions.ts`, `src/lib/scoring.ts`, `src/components/game.tsx`.

## Local development

```bash
createdb crowd_guess            # or any Postgres
cp .env.example .env.local      # set DATABASE_URL
npm install
npm run db:migrate
npm run db:seed                 # loads src/data/questions.json, 5/day from the day before round #1
npm run dev
```

Testing helpers (local only):

- `ALLOW_ANY_DATE=1` in `.env.local` lets you open any round, e.g. `http://localhost:3000/?date=2026-12-18`.
- `npm run db:simulate -- 2026-12-17 200` adds 200 fake players' votes for a day.
- `npm test` runs the scoring unit tests.

## Adding questions

Append to `src/data/questions.json` (`text`, `options`, `split` as rough percentages, optional `target` option index; default 0) and re-run `npm run db:seed`. Questions are assigned to days in order, 5 per day. Aim for questions that split the crowd 30–70.

### Generating questions with Claude

Local script only; the app never calls Claude. Pick how it reaches Claude with `--via`:

| `--via` | Uses | Billing |
| --- | --- | --- |
| `subscription` | Your Claude Pro/Max login via the Claude Code CLI (`claude -p`, latest Opus) | Counts toward your plan's usage limits |
| `api` | `ANTHROPIC_API_KEY` in `.env.local` (Claude Opus 5) | Pay-as-you-go API |
| `auto` (default) | `api` if `ANTHROPIC_API_KEY` is set, otherwise `subscription` | |

For `subscription`, install Claude Code and sign in once with `claude` (choose your claude.ai account). The script removes any API key from Claude Code's environment so it can't fall back to API billing.

```bash
npm run questions:generate                          # 7 days → src/data/questions.draft.json
npm run questions:generate -- --days 14 --theme "winter" --via subscription
# review / edit / delete entries in the draft (keep whole days of 5)
npm run questions:accept                            # validate, append to questions.json, delete draft
npm run db:seed
```

The script sends your existing questions so Claude avoids repeats, then filters out duplicates, bad splits and too-predictable questions. Running `generate` again tops up the existing draft. Splits are Claude's estimates, used only as the starter votes.

## Analytics & ads

Google Analytics 4 and AdSense are built in but **off until you set their IDs** (see `.env.example`). Add them in Vercel → Settings → Environment Variables (Production), then **redeploy** — `NEXT_PUBLIC_*` values are baked in at build time.

| Variable | Turns on |
| --- | --- |
| `NEXT_PUBLIC_GA_ID` | GA4 page views + events: `votes_submitted`, `round_complete` (score), `share` (method) |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | AdSense script, `/ads.txt`, Google's consent message |
| `NEXT_PUBLIC_ADSENSE_SLOT_RESULTS` | Ad at the bottom of the results screen |
| `NEXT_PUBLIC_ADSENSE_SLOT_CONTENT` | Ad on the How to play page |
| `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_CONTACT_EMAIL` | Shown on `/privacy` |

Consent (UK/EU/CH): Google Consent Mode v2 defaults are set before any tag loads. With **GA only**, the site's own banner asks. With **AdSense**, enable Google's certified consent message in AdSense → Privacy & messaging (it replaces the banner). "Cookie settings" in the footer reopens whichever is active. Ads are never shown on the vote/predict steps, to avoid accidental taps.

AdSense review needs the privacy page (`/privacy`) and usually a custom domain.

## Deploying (Vercel + Neon)

1. Push this repo to GitHub and import it in Vercel.
2. In the Vercel project, add **Neon** from Storage / Marketplace — it sets `DATABASE_URL`.
3. Run migrations and seed against Neon from your machine:
   ```bash
   DATABASE_URL="postgres://…neon.tech/…" npx drizzle-kit migrate
   DATABASE_URL="postgres://…neon.tech/…" npm run db:seed
   ```
4. Do **not** set `ALLOW_ANY_DATE` in production.
