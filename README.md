# Alpha Sprint Kickstart Lab Site

Interactive event landing page for the AI Enablement Council.

## What It Includes

- Terminal-inspired hero UI with mobile-responsive layout
- Two-button excitement interaction:
  - `VERY EXCITED`: celebratory effects + audio + modal prompt
  - `NOT EXCITED`: evasive behavior (mobile-tuned)
- Kawaii pixel mascot with dynamic moods
- Countdown to March 4, 1:00 PM local time
- Lightning favicon
- Submission form persisted to Postgres via Vercel Serverless API
- Hidden admin console for viewing submissions

## Project Structure

- `index.html`: main page markup
- `styles.css`: full visual system and responsive styles
- `script.js`: interaction logic, mascot behavior, modal, submission flow
- `api/submissions.js`: Vercel serverless API (GET/POST submissions)
- `admin-console.html`: hidden admin UI for submission review
- `admin-console.js`: admin console client logic
- `favicon.svg`: lightning favicon

## Local Development

```bash
npm install
npx vercel dev
```

Then open `http://localhost:3000`.

## Deploy to Vercel

```bash
npx vercel --prod
```

## Required Environment Variables (Vercel)

- `POSTGRES_URL`: Postgres connection string (Supabase transaction pooler recommended)
- `DATABASE_URL`: same value as `POSTGRES_URL`
- `ADMIN_KEY`: secret used by `admin-console.html` to read submissions

## Admin Console

Hidden path:

- `/admin-console.html`

Enter `ADMIN_KEY` to fetch recent submissions through protected `GET /api/submissions`.
