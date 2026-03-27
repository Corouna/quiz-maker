# Quiz Maker

A React app for creating and taking quizzes, built as part of a take-home assessment.

## Prerequisites

This app requires a backend API to run. The backend is provided separately as part of the assessment — it's a Node.js + SQLite server that runs on `http://localhost:4000`.

Set it up first before running this app:

```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

Once the backend is running, come back here.

---

## Getting started

**1. Set up environment variables**

Copy the example env file and adjust if needed:

```bash
cp .env.example .env
```

The file contains two values:

| Variable | Default | Description |
|---|---|---|
| `VITE_BASE_API_URL` | `http://localhost:4000` | URL of the backend API |
| `VITE_SIMULATE_LOADING` | `false` | Set to `true` to add an artificial loading delay during development |

The defaults work out of the box as long as the backend is running on port 4000, so you usually don't need to change anything.

**2. Install and run**

```bash
npm install
npm run dev
```

The app runs on `http://localhost:5173`.

---

## Running tests

```bash
npm test
```

---

## How it works

**Builder** (`/`)
1. Enter a quiz title and description, then click **Create Quiz**
2. A quiz ID is shown — note it down, you'll need it to take the quiz
3. Click **+ Add Question** to add questions (new blocks appear at the top, expanded)
4. Fill in the prompt, question type, and correct answer, then click **Save Question**
5. Saved blocks collapse automatically; unsaved blocks can be removed with ✕

**Player** (`/quiz`)
1. Enter the quiz ID and click **Load Quiz**
2. Click **Start Quiz** to begin
3. Navigate between questions with Previous / Next
4. Submit on the last question

**Results** (`/result/:id`)
- Overall score
- Per-question correct / wrong breakdown with your answer vs the expected answer
- Anti-cheat activity summary (tab switches and pastes)

---

## Architecture decisions & trade-offs

**React + Vite over Next.js** — the brief allows either, but Next.js would have been the wrong tool here. This is a pure client-side app with no need for server-side rendering, API routes, or file-based routing. Using Next.js in SPA mode just to satisfy a framework requirement would have added configuration overhead with no real benefit. Vite gives a faster dev experience and a simpler setup, which is more appropriate for the scope.

**TanStack Query for all API calls** — `useQuery` for fetching, `useMutation` for writes. Handles loading and error states without boilerplate and keeps the components focused on rendering.

**Feature-based folder structure** — split into `builder`, `player`, and `result` folders, each owning its page and hooks. A bit more folders than strictly necessary at this scale, but the boundaries are clear and easy to navigate.

**Local component state over global state** — no Zustand or Context. The quiz attempt flow is linear (`attemptId` → `answers` → `currentIdx` → submit), so keeping state in the page component is the right level. Global state here would have been overkill.

**Result page relies on router state** — when the player submits, the graded result comes back in the submit response and gets passed through `navigate(..., { state })`. This avoids an extra network round-trip on the happy path. If someone navigates directly to a result URL (e.g. after a page refresh), a message is shown directing them back to the quiz — there is no backend endpoint to re-fetch a result by attempt ID.

**Question prompt parsing kept simple** — `parsePrompt` splits on triple backticks to render inline code blocks. Covers the main use case without pulling in a full markdown library.

**No optimistic updates for answer saves** — answers are sent to the backend on selection (MCQ) or on blur (short answer), but failures are silent. Given the scope this felt like the right call — adding retry/rollback logic would have added complexity disproportionate to the feature.

**Question blocks in the builder are keyed by a local ID, not array index** — this means prepending new questions to the top doesn't corrupt the saved/error state for existing questions.

---

## Anti-cheat

When a quiz attempt is active the app tracks:

- **Tab/window blur** — user leaves the tab or switches windows. Logged as `tab blur - <timestamp>`.
- **Tab/window focus** — user returns to the tab. Logged as `tab focus - <timestamp>`.
- **Paste** — any paste event while the attempt is active. Logged as `paste - <timestamp>`.

Events are sent to `POST /attempts/:id/events` in real time. The `useAntiCheat` hook attaches listeners to `window` once an attempt ID is available and cleans them up on unmount.

On submit, the running counts are passed to the result page via router state and shown as a compact summary: "Tab switches: N / Pastes: N".
