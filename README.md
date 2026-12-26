# Attention Deficit Octopus

Inky is a small daily system for ADHD brains.
It helps you choose one task each day.
It records your real work.
It shows the results each week.
Agents can read and write the same data.

## Description

Attention Deficit Octopus is the repository name.
Inky is the app name.
The app gives you a calm dashboard, one daily highlight, and a flexible focus timer.
It also gives agents a REST API.
You can connect Google Calendar for reminders.

## Screens

| Screen | Purpose |
|---|---|
| **Today** | Energy, `Brain dump`, one highlight, one 2-minute commitment, focus sprint, and overwhelm mode. |
| **Inbox** | Quick capture and triage. Set a bucket, energy, and first step. |
| **Week** | Highlight rate, focus minutes, urgent share, time estimate, and weekly review. |
| **Projects** | Goals and projects with progress bars. |
| **Settings** | Account, password, agent keys, and calendar. |

Every screen has tappable `?` hints.

## Quick start

1. Copy `.env.example` to `.env.local`.
2. Set `DATABASE_URL`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL`.
3. Run `npm install`.
4. Run `npm run db:generate`.
5. Run `npm run db:migrate`.
6. Set `ALLOW_SIGNUP=true`, `SEED_EMAIL`, and `SEED_PASSWORD` in the environment.
7. Run `npm run seed`.
8. Run `npm run dev`.
9. Open `http://localhost:3000`.

The seed script creates one account.
It also claims old rows that have no owner.

## Stack

- Next.js 16 and React 19.
- Better Auth.
- Neon Postgres and Drizzle ORM.
- Tailwind CSS.
- Google Calendar API. This part is optional.

## Auth

The app uses email and password.
Public sign-up is off.
The seed script creates one account.
You can change the password in Settings.
There is no password reset email.

## Phone app

Inky installs from the browser. It uses the same account and data.

- **iPhone:** Open the app in Safari. Tap Share, then **Add to Home Screen**.
- **Android:** Open the app in Chrome. Open the menu, then tap **Add to Home screen**.

Without a connection, the app still opens and you can capture tasks.
Captures stay on the device. The app sends them when it is open and online.
Other data needs a connection.

The service worker is `public/sw.js`. It runs in production builds only.
It caches page shells and build assets. It never caches API responses.
Each deploy gets a new cache from `VERCEL_GIT_COMMIT_SHA`.

## Claude and ChatGPT

Inky is also an MCP server, so an AI app can work with your tasks directly.
The address is `https://your-app.vercel.app/api/mcp`. Settings has a button that copies it.

- **Claude:** In Settings, open Connectors and add a custom connector. Paste the address, then press **Connect**.
- **ChatGPT:** On the web, turn on developer mode. In Plugins, add a custom MCP server. Paste the address and choose OAuth.
- **Claude Code:** Run `claude mcp add --transport http inky <address>`, then `/mcp` to sign in.

You sign in to Inky and choose if the app can make changes or only look.
Disconnect an app in Settings. Its access stops at once.

| Tool | What it does |
|---|---|
| `get_today`, `list_tasks`, `pick_task`, `get_week`, `list_projects` | Read |
| `add_tasks`, `update_task`, `add_project` | Capture and change tasks |
| `plan_day` | Set the highlight, micro-commitment, and energy, or add to the brain dump |
| `start_focus`, `stop_focus` | Run the timer |
| `save_week_review` | Save the weekly review |

No tool deletes anything.
An app identifies itself with a [Client ID Metadata Document](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization#client-id-metadata-documents). Open client registration is off.
A client that sends a fixed header can use an agent key instead.
Sign-in needs HTTPS or `localhost`, and `BETTER_AUTH_URL` must match the address you open.

## Agent API

Create a key in **Settings**.
Send the key in the header:

```
Authorization: Bearer <key>
```

The key has no expiry and no rate limit.
The dashboard uses a session cookie instead.

| Method | Path | Body or query |
|---|---|---|
| GET | `/api/v1/tasks` | `?status=inbox&energy=low&projectId=` |
| POST | `/api/v1/tasks` | `{ title, bucket?, energy?, firstStep?, status?, due?, projectId? }` |
| PATCH | `/api/v1/tasks/:id` | `{ title?, status?, bucket?, energy?, firstStep?, estimateMin?, actualMin?, due?, projectId? }` |
| DELETE | `/api/v1/tasks/:id` | None |
| GET | `/api/v1/daily` | `?date=YYYY-MM-DD` |
| POST | `/api/v1/daily` | `{ date, brainDump?, highlightTaskId?, microCommitment?, microDone?, energy? }` |
| GET | `/api/v1/sprints` | None |
| POST | `/api/v1/sprints` | `{ taskId?, kind?: "focus" \| "break" }` |
| PATCH | `/api/v1/sprints` | `{ id, minutes?, focusRating?, notes? }` |
| GET | `/api/v1/pick` | `?energy=low` |
| GET | `/api/v1/summary` | `?week=YYYY-MM-DD` |
| GET | `/api/v1/review` | `?week=YYYY-MM-DD` |
| POST | `/api/v1/review` | `{ weekStart, wentWell?, didntGoWell?, nextFocus? }` |
| GET | `/api/v1/goals` | None |
| POST | `/api/v1/goals` | `{ title, why?, targetDate? }` |
| GET | `/api/v1/projects` | None |
| POST | `/api/v1/projects` | `{ title, goalId? }` |
| GET | `/api/v1/calendar/health` | None |

`PATCH /api/v1/sprints` ends a running sprint.
Send `minutes` to correct its length, for example when the timer was forgotten.
You can send a rating or a correction after the sprint ends.
A focus sprint adds its minutes to `actualMin` on its task.

Example:

```bash
curl -X POST https://your-app.vercel.app/api/v1/tasks \
  -H "Authorization: Bearer $AGENT_API_KEY" \
  -H "content-type: application/json" \
  -d '{"title":"Email landlord","bucket":"must","energy":"low","firstStep":"Open Gmail"}'
```

## Calendar

Calendar events are optional.
To connect Google Calendar:

1. Enable the Google Calendar API in Google Cloud.
2. Create a service account.
3. Create a JSON key.
4. Share your calendar with the service account. Use the permission "Make changes to events".
5. Add `GOOGLE_SERVICE_ACCOUNT_JSON` in Vercel.
6. Set the calendar ID and times in **Settings**.
7. Press **Test calendar**.

The app creates three event types:

- The daily highlight.
- The micro-commitment.
- The due date of a task.

The app keeps an event after you complete a task.
Times are set for each user.
The default timezone is `Asia/Kolkata`.

## Deploy

1. Import the repository in Vercel.
2. Create a Neon database.
3. Set `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` in Vercel.
4. Run `npm run db:migrate` with the Neon URL.
5. Run the seed script with the Neon URL.
6. Run `vercel --prod`.

Use the pooled Neon URL for `DATABASE_URL`.
Use the direct Neon URL for migrations.

## Project structure

- `app/` contains pages and API routes.
- `components/` contains UI components.
- `lib/` contains auth, data, calendar, and helpers.
- `drizzle/` contains SQL migrations.
- `scripts/seed.ts` creates the first account.

## Notes

- Public sign-up is off.
- Add a database backup.
- Vercel Hobby is not for commercial use.
- The dashboard refreshes when you save and when the tab regains focus. It has no push update.
- Neon free tier sleeps when idle.
