# Habitly

A simple daily habit tracker you can actually use every day. Add a habit, tick it off when you do it, and watch your streak grow.

**Live app:** https://anand729-prog.github.io/habitly/
**Repo:** https://github.com/anand729-prog/habitly

## What it does

- **Add habits** — type a habit name and pick an emoji for it. Duplicate names are blocked.
- **Mark habits done** — tap "Mark done" to tick a habit off for today (tap again to undo).
- **Streaks** — every habit shows its current streak in days; a missed day resets it.
- **Progress** — each habit shows what share of the last 7 days you completed it.
- **Weekly chart** — a bar chart of the share of habits completed each day for the last 7 days, with today highlighted.
- **Summary stats** — active habits, best streak, habits done today, and this week's completion rate.
- **Filters** — view All habits, Done today, or Pending.
- **Daily quote** — a new motivational quote every day (fetched from dummyjson.com, with built-in quotes as a fallback when offline).
- **Dark mode** — toggle in the header; your choice is remembered, and it follows your system preference the first time.
- **Saved in your browser** — habits are stored in localStorage, so they survive a refresh. No account, no server, and your habit data is never sent anywhere.
- **Mobile-friendly and accessible** — works on a phone, with large tap targets, visible keyboard focus states, screen-reader labels, and animations that switch off if you prefer reduced motion.

## Tech

- HTML, CSS and vanilla JavaScript — no frameworks, no build step.
- Nunito font from Google Fonts.
- Daily quote from the dummyjson.com quotes API.

## Run it

Just open `index.html` in a browser, or visit the live link above.

## How it was built

Built during the CodGen Frontend Development Internship (Nov–Dec 2026):

- **Week 1** — layout and habit cards.
- **Week 2** — add / complete / delete, localStorage, daily quote.
- **Week 3** — streaks, weekly chart, filters and stats.
- **Week 4** — dark mode, animations, mobile and accessibility polish, README.

## Author

Anand Sharma — BCA graduate, 2026.
