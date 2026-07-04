# SSC CGL MASTER

**Your complete 365-day, offline-first SSC CGL preparation ecosystem.**

Not a to-do list — a full study operating system. Countdown, adaptive planner, Pomodoro study sessions with generated ambient sound, spaced-repetition revision, mock analytics, streaks with freeze days, habit tracking, error notebook, vocabulary flashcards, a searchable formula book, and a reflective journal. Everything runs in the browser, works fully offline, and stores all your data locally on your device — no account, no server, no tracking.

---

## ✨ Highlights

- **Live exam countdown** ticking to the second, with a rotating daily motivational quote.
- **Exam-readiness score** blending syllabus completion, mock accuracy, consistency and revision health.
- **Adaptive 365-day planner** — the full real SSC CGL syllabus is paced across your remaining days. Miss a day and the plan silently redistributes. Weak subjects get a 25% time buffer and earlier slots. Nothing to edit by hand.
- **Study sessions** — 25 / 50 / 90-minute or custom Pomodoro with break cycles, distraction-free fullscreen focus mode, four procedurally generated ambient soundscapes (rain, forest, library, white noise) built with the Web Audio API (zero audio files), and markdown session notes.
- **Streaks that respect real life** — daily / weekly / monthly / yearly streaks, up to 3 freeze days, and a recovery challenge (study 2× your target the next day to restore a broken streak).
- **GitHub-style 365-day heatmap** of your consistency.
- **Subjects** — Quant, Reasoning, English, General Awareness and Computer, broken into real units → topics → subtopics with completion, hours, revision counts and weak/favorite/bookmark flags.
- **Spaced-repetition revision hub** — topics, error notes and vocabulary all resurface on a 1 → 3 → 7 → 15 → 30 → 60-day schedule.
- **Mock analytics** — section-wise scores, accuracy, negative marking, score/accuracy trends, weak-section detection and a rule-based rank-zone prediction.
- **Error notebook**, **PYQ tracker**, **current affairs**, **vocabulary flashcards**, **formula book** — all searchable, filterable and bookmarkable, pre-seeded with real content.
- **Analytics** — daily/weekly/weekday study charts, subject radar, mock trends (Recharts).
- **Journal** — mood / focus / energy / sleep ratings, distraction & time-wasted tracking, a productivity score and rule-based daily suggestions, plus a weekly review.
- **Achievements** — 18 unlockable milestones for streaks, hours and subject mastery.
- **Backup & restore** — export/import your entire journey as a JSON file. Automatic IndexedDB backup runs in the background.
- **Offline reminders** via the Notification API, dark/light themes and five accent colours.

---

## 🛠 Tech stack

- **React 18** + **TypeScript** (strict)
- **Vite 5** build tooling
- **Tailwind CSS 3** with a custom dark "night-lamp" design system
- **Framer Motion** for page & micro-animations
- **Zustand** (with `persist`) for state, mirrored to **IndexedDB** for durable local backup
- **Recharts** for data visualisation
- **React Router** (HashRouter, for zero-config static hosting)
- Fonts bundled locally via `@fontsource-variable` (Bricolage Grotesque, Instrument Sans, JetBrains Mono) — no external font requests, truly offline.

No backend. No API keys. No external calls at runtime.

---

## 🚀 Getting started

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
# → open the printed localhost URL

# 3. Build for production
npm run build
# → outputs a static site to /dist

# 4. Preview the production build
npm run preview
```

Requires Node.js 18+.

---

## 📦 Deploying

The production build in `/dist` is fully static and uses **relative asset paths** plus **hash-based routing**, so it works anywhere with no configuration:

- Drag `/dist` onto **Netlify** or **Vercel**.
- Push to **GitHub Pages** (works from a project subpath out of the box).
- Serve `/dist` with any static file server.

Because routing is hash-based and assets are relative, it even runs from a plain folder without a server for quick local checks.

---

## 🔒 Your data

Everything you enter lives only in your browser's local storage, with an automatic IndexedDB backup. Nothing is ever uploaded. Use **Settings → Export backup** to save a JSON copy, and **Import** to restore it on another device or after clearing your browser.

---

## 🗂 Project structure

```
src/
  lib/          types, syllabus data, utilities, Zustand store, sound & notifications
  components/   Layout, reusable UI primitives, heatmap
  pages/        20 feature pages (Dashboard, Planner, Session, Subjects, Mocks, …)
  App.tsx       routing, onboarding gate, achievement watcher
  main.tsx      entry point
```

All syllabus, vocabulary and formula content is real SSC CGL material — no placeholders, no lorem ipsum.

---

*Crafted by Valapatla Yaswanth.*
