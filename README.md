# SpendWise – MERN Expense Tracker

A small full-stack expense tracker. Log expenses, search and filter them, see total spend by category, and export the filtered list as CSV.

> Built for the Frigga Cloud Labs Software Developer Intern assessment.

**Repository:** https://github.com/vivekjadhav23/spendwise
**Demo video:** `<ADD LINK>`

## Problem it solves
People lose track of where small daily spends go. SpendWise gives a fast way to record each expense, an instant view of totals per category for any date range, and a CSV export for use in a spreadsheet.

## Features
- Add, edit and delete expenses (title, amount in ₹, category, date, optional note)
- Search by title; filter by category and date range
- Live summary: total spent, expense count and a per-category bar breakdown
- **CSV export** of the currently filtered list (title, amount, category, date, note) with quote escaping and protection against spreadsheet formula injection
- Client-side and server-side validation with clear messages
- Loading, empty and error states, including "server unreachable"
- Automated API tests (Jest + Supertest + in-memory MongoDB)

## Technologies used
MongoDB (Atlas or local) with Mongoose, Express.js, React 18 (Vite), Node.js, express-validator, Jest, Supertest.

## Architecture
```
spendwise/
├── server/
│   ├── src/
│   │   ├── config/db.js              # Mongo connection
│   │   ├── models/Expense.js         # Mongoose schema
│   │   ├── controllers/              # request handling, DB logic, CSV export
│   │   ├── routes/                   # URL → controller mapping
│   │   ├── middleware/               # validation + central error handler
│   │   ├── app.js                    # Express app (exported for tests)
│   │   └── server.js                 # connects DB, starts listener
│   └── tests/expense.test.js
├── client/
│   └── src/
│       ├── services/api.js           # all fetch calls in one place
│       ├── components/               # Form, List, Filters, Summary
│       └── App.jsx                   # state + data loading
└── docs/                             # screenshots
```
Flow: React component → `services/api.js` → Express route → validation middleware → controller → Mongoose → MongoDB. Errors from any layer reach `errorHandler`, which returns consistent JSON.

Design notes:
- `/summary` and `/export` are declared **before** `/:id` in the router so they are not captured as an id.
- Controllers whitelist body fields before writing to the database.
- Validation runs on both the client (fast feedback) and the server (source of truth).

## API
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/expenses?search=&category=&from=&to=` | List (newest first) |
| GET | `/api/expenses/summary` (same filters) | Total, count, per-category totals |
| GET | `/api/expenses/export` (same filters) | Download matching expenses as CSV |
| GET | `/api/expenses/:id` | One expense |
| POST | `/api/expenses` | Create |
| PUT | `/api/expenses/:id` | Update (partial allowed) |
| DELETE | `/api/expenses/:id` | Delete |
| GET | `/api/health` | Health check |

Errors: `400` `{ message, errors:[{field,message}] }`, `404` `{ message }`, `500` `{ message }`.

## Setup and installation
Prerequisites: Node.js 18+, and either a local MongoDB or a free MongoDB Atlas cluster.

```bash
git clone https://github.com/vivekjadhav23/spendwise.git
cd spendwise
```

**1. API**
```bash
cd server
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
npm install
```
Edit `server/.env`:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/spendwise
CLIENT_ORIGIN=http://localhost:5173
```
For Atlas, use your connection string with the database name `spendwise` before the `?` and your real password in place of the placeholder (no angle brackets). Never commit `.env`.

**2. Client**
```bash
cd client
npm install
```

## Run the application
Use two terminals.
```bash
# terminal 1
cd server && npm run dev      # http://localhost:5000/api/health

# terminal 2
cd client && npm run dev      # http://localhost:5173
```
If the browser shows proxy errors (`ECONNREFUSED`), the API is not running or cannot reach MongoDB. Check the server terminal.

## Run the tests
```bash
cd server && npm test
```
The first run downloads a MongoDB binary for `mongodb-memory-server`; no real database is touched. Last run: **16 tests passing**.

Covered: create, validation errors (missing title, negative amount, bad category, malformed JSON), list ordering, filters and search, summary totals, partial update, delete and 404, malformed id, unknown route, and CSV export (filters applied, empty result, commas and quotes in titles, formula-prefix neutralisation).

## Screenshots
App screenshots: `<ADD: take 2-3 of the running app and save them in docs/, then link them here, or delete this line>`

Code0 usage screenshots are shown inside the "AI development experience" section below. All images are in the `docs/` folder.

## Known limitations
- **No authentication or per-user access control.** All expenses share one list, so the API must not be exposed to untrusted clients. (Raised by the Code0 Security Reviewer; deliberately out of scope for this demo.)
- No pagination; fine for hundreds of records, not tens of thousands
- Currency is fixed to INR
- No automated frontend tests; the UI was tested manually
- Dates are stored in UTC, so a date near midnight can display a day off in some time zones
- No rate limiting or security headers (e.g. `helmet`) yet
- CSV formula neutralisation prefixes a single quote to affected title/note cells, so those cells show a leading `'` in some spreadsheet tools

## AI development experience – Code0
I used the CodeZero (Code0) VS Code extension with **GitHub Copilot** as the provider. At first the chat returned a "not authenticated" error, which I fixed by running `copilot login` in a terminal. I used the chat, the plan-and-approve flow (Tasks), the Test Writer and Security Reviewer specialist agents, and the Git Tree view.

### 1. Understanding the codebase: tracing the create flow
- **Asked:** "Trace what happens when the client creates an expense, from the React form to MongoDB."
- **How Code0 helped:** Returned an 8-step trace: `ExpenseForm.jsx` → `App.jsx` → `services/api.js` → router and validation → controller → Mongoose schema → MongoDB → 201 response and list refresh. It also pointed to the existing test for that path.
- **What I verified myself:** `<EDIT: e.g. read each file and confirmed the trace; confirmed the saved document with createdAt/updatedAt in Atlas>`
- **Outcome:** I can explain the full request flow and where validation and error handling happen.

![Provider error and my prompt](docs/Screenshot_2026-12-20_192518.png)
![Code0 trace of the create flow](docs/Screenshot_2026-12-20_192846.png)

### 2. Filtered CSV export, built from an approved plan
- **Asked:** `<EDIT: paste your actual prompt>`
- **How Code0 helped:** Wrote a 2-task plan (backend CSV endpoint, frontend download) with the commands it was allowed to run (`npm --prefix server test`, `npm --prefix client run build`). I read and approved it. Code0 then added `GET /api/expenses/export`, which reuses the existing filters, and a "Download CSV" link beside the filters. Its own checks: backend tests passed, client production build succeeded.
- **What I verified myself:** `<EDIT: e.g. downloaded with and without filters; opened a file with a title containing a comma and quotes; tried an empty result; checked /export is declared before /:id; reviewed the diff>`
- **Outcome:** Working export that matches the on-screen filters. `<EDIT: anything you fixed or changed>`

![Approved plan, tasks 2/2 and implementation summary](docs/Screenshot_2026-12-20_193642.png)

### 3. Tests for the export (Test Writer)
- **Asked:** "Write Jest/Supertest tests for GET /api/expenses/export: filters applied, empty result, and a title containing commas and quotes."
- **How Code0 helped:** Added three test cases (filter matching, header-only CSV for an empty result, escaping of commas and quotes) and ran the suite.
- **What I verified myself:** `<EDIT: e.g. ran npm test myself; temporarily broke the escaping and confirmed a test failed, then restored it>`
- **Outcome:** Export behaviour is covered by regression tests.

![Test Writer prompt and result](docs/Screenshot_2026-12-20_193642.png)

### 4. Security review and fix (Security Reviewer)
- **Asked:** "Review the server for security problems and rate each finding."
- **How Code0 helped:** The reviewer ran read-only and reported two findings: **High**: no authentication or authorization on any route; **Medium**: CSV formula injection, since titles or notes starting with `=`, `+`, `-` or `@` can execute in spreadsheet software. It did not run a dependency scan.
- **Accepted: CSV formula injection.** I then asked Code0: "Neutralize CSV formula injection in the export: for title and note cells that start with =, +, -, @, tab or carriage return, prefix a single quote. Do not change amount or date. Add a regression test." It changed the export and added a regression test covering all six prefixes; the suite then passed (16 tests).
- **Rejected for this task: authentication.** It is out of scope for a single-user demo, so it is documented under Known limitations.
- **What I verified myself:** `<EDIT: e.g. exported a row titled "=1+1" and opened it in Excel (shows as text, not 2); confirmed amount/date columns unchanged; ran npm test; ran npm audit and noted results>`
- **Outcome:** One finding fixed and tested, one consciously deferred and documented.

![Security Reviewer running](docs/Screenshot_2026-12-20_193846.png)
![Security Reviewer findings](docs/Screenshot_2026-12-20_193924.png)
![Formula injection fix and 16 passing tests](docs/Screenshot_2026-12-20_194229.png)

### Evidence
Screenshots are in `docs/` under their original names:
- `Screenshot_2026-12-20_192518.png`: first chat attempt (Copilot sign-in error) and my trace prompt
- `Screenshot_2026-12-20_192846.png`: Code0's 8-step trace
- `Screenshot_2026-12-20_193642.png`: approved plan (tasks 2/2), CSV implementation summary, Test Writer request and result
- `Screenshot_2026-12-20_193846.png`: Security Reviewer agent running in the background
- `Screenshot_2026-12-20_193924.png`: Security Reviewer findings
- `Screenshot_2026-12-20_194229.png`: formula-injection fix with 16 passing tests
- `Screenshot_2026-12-20_194430.png`: Code0 Git Tree showing the commit on its branch

![Code0 Git Tree](docs/Screenshot_2026-12-20_194430.png)
