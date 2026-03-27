# Quiz Maker

A React app for creating and taking quizzes, built as part of a take-home assessment.

## Running locally

### 1. Start the backend

```bash
cd backend
npm install
cp .env.example .env
npm run seed   # initialises the DB with sample data
npm run dev    # runs on http://localhost:4000
```

### 2. Start the frontend

```bash
cd frontend
npm install
npm run dev    # runs on http://localhost:5173
```

### 3. Run tests

```bash
cd frontend
npm test
```

---

## App flow

**Builder** (`/`)
1. Enter a quiz title and description, then click **Create Quiz**
2. A quiz ID is shown — keep note of it to share with a taker
3. Click **+ Add Question** to add questions (they appear at the top, expanded)
4. Fill in the prompt, type, and correct answer, then **Save Question**
5. Saved blocks collapse automatically; unsaved blocks can be removed with ✕

**Player** (`/quiz`)
1. Enter a quiz ID and click **Load Quiz**
2. Click **Start Quiz** to begin the attempt
3. Navigate between questions with Previous / Next
4. Submit on the last question

**Results** (`/result/:id`)
- Overall score
- Per-question correct / wrong breakdown with expected vs given answer
- Anti-cheat activity summary (tab switches and pastes)

---

## Architecture decisions & trade-offs

**TanStack Query for all API calls** — `useQuery` for fetching, `useMutation` for writes. Handles loading and error states without boilerplate and keeps the components focused on rendering.

**Feature-based folder structure** — split into `builder`, `player`, and `result` folders, each owning its page and hooks. A bit more folders than strictly necessary at this scale, but the boundaries are clear and it's easy to navigate.

**Local component state over global state** — no Zustand or Context. The quiz attempt flow is linear (`attemptId` → `answers` → `currentIdx` → submit), so keeping state in the page component is the right level. Global state here would have been overkill.

**Result page relies on router state** — when the player submits, the graded result comes back in the submit response and is passed through `navigate(..., { state })`. This avoids an extra network round-trip. If someone navigates directly to a result URL (e.g. after a page refresh), the data is gone and a message is shown directing them back to the quiz — there is no backend endpoint to re-fetch a result by attempt ID.

**Question prompt parsing kept simple** — `parsePrompt` splits on triple backticks to render inline code blocks. Covers the main use case without pulling in a full markdown library.

**No optimistic updates for answer saves** — answers are sent to the backend on selection (MCQ) or on blur (short answer), but failures are silent. Given the scope this felt like the right call — adding retry/rollback logic would have added complexity disproportionate to the feature.

**Question blocks in the builder are keyed by a local ID, not array index** — this means prepending new questions to the top doesn't corrupt saved/error state for existing questions.

---

## Anti-cheat

When a quiz attempt is active the app tracks:

- **Tab/window blur** — user leaves the tab or switches windows. Logged as `tab blur - <timestamp>`.
- **Tab/window focus** — user comes back. Logged as `tab focus - <timestamp>`.
- **Paste** — any paste event in the window while the attempt is active. Logged as `paste - <timestamp>`.

Events are sent to `POST /attempts/:id/events` as they happen. The `useAntiCheat` hook attaches listeners to `window` once an attempt ID is available and removes them on unmount.

On submit, the running counts (`tabSwitches`, `pastes`) are passed directly to the result page via router state and shown as a compact summary: "Tab switches: N / Pastes: N".
