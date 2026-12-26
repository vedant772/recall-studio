# Recall Studio

A local-first learning workspace for flashcards, spaced repetition and study analytics. Built with vanilla JavaScript, CSS and Node.js.

## Preview the experience

- **Overview** shows due cards, study streaks, daily reviews and deck counts.
- **Study session** reveals answers and schedules the next review from your rating.
- **Card library** lets you search, filter by deck and create cards.
- **Insights** shows 14 days of activity and rating totals.

The app starts with sample programming flashcards and a fictional review history.

## Getting started

Requires Node.js 20 or later. From this folder run

```bash
npm start
```

Open http://127.0.0.1:3000. No dependency installation is needed. Set the PORT environment variable if port 3000 is occupied.

## How scheduling works

Ratings determine the next due time. Again schedules a retry in 10 minutes. Hard uses at least 1 day, Good at least 3 days, and Easy at least 7 days. Subsequent intervals grow using simple multipliers in `src/model.mjs`. This is a demonstration scheduling algorithm.

## Tests

```bash
npm test
```

Tests cover review intervals, due queues, activity, streaks and library filtering.

## Structure

```text
index.html       Application shell
style.css        Responsive interface
server.mjs       Local HTTP server
src/app.mjs      UI and browser storage
src/model.mjs    Scheduling and analytics
src/seed.mjs     Sample cards and activity
tests/           Automated tests
```

## Storage and scope

Cards and reviews are saved in browser local storage on the current origin. They remain on the current browser and device. Clearing site data resets the demo. There is no account service, cloud sync or external AI integration.
