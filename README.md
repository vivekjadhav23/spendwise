# SpendWise – MERN Expense Tracker

A small full-stack expense tracker. Log expenses, filter and search them, and see total spend broken down by category.

> Built for the Frigga Cloud Labs Software Developer Intern assessment.

## Problem it solves
People lose track of where small daily spends go. SpendWise gives a fast way to record each expense and an instant view of totals per category for any date range.

## Features
- Add, edit and delete expenses (title, amount in ₹, category, date, optional note)
- Search by title, filter by category and date range
- Live summary: total spent, expense count and a per-category bar breakdown
- Client-side and server-side validation with clear messages
- Loading, empty and error states (including "server unreachable")
- Automated API tests (Jest + Supertest + in-memory MongoDB)

## Tech stack
MongoDB + Mongoose, Express.js, React 18 (Vite), Node.js, express-validator, Jest, Supertest.

## Architecture
```
spendwise/
├── server/
│   ├── src/
│   │   ├── config/db.js              # Mongo connection
│   │   ├── models/Expense.js         # Mongoose schema
│   │   ├── controllers/              # request handling + DB logic
│   │   ├── routes/                   # URL → controller mapping
│   │   ├── middleware/               # validation + central error handler
│   │   ├── app.js                    # Express app (exported for tests)
│   │   └── server.js                 # connects DB, starts listener
│   └── tests/expense.test.js
└── client/
    └── src/
        ├── services/api.js           # all fetch calls in one place
        ├── components/               # Form, List, Filters, Summary
        └── App.jsx                   # state + data loading
```
Flow: React component → `services/api.js` → Express route → validation middleware → controller → Mongoose → MongoDB. Errors from any layer reach `errorHandler`, which returns consistent JSON.

## API
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/expenses?search=&category=&from=&to=` | List (newest first) |
| GET | `/api/expenses/summary` (same filters) | Total, count, per-category totals |
| GET | `/api/expenses/:id` | One expense |
| POST | `/api/expenses` | Create |
| PUT | `/api/expenses/:id` | Update (partial allowed) |
| DELETE | `/api/expenses/:id` | Delete |

Errors: `400` `{ message, errors:[{field,message}] }`, `404` `{ message }`, `500` `{ message }`.

## Setup
Prerequisites: Node.js 18+, and MongoDB running locally **or** a free MongoDB Atlas URI.

```bash
git clone <your-repo-url>
cd spendwise

# 1. API
cd server
cp .env.example .env        # edit MONGO_URI if using Atlas
npm install
npm run dev                 # http://localhost:5000

# 2. Client (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

## Run tests
```bash
cd server && npm test
```
The first run downloads a MongoDB binary for `mongodb-memory-server`; no local database is touched.

## Screenshots
_Add screenshots here: `docs/home.png`, `docs/edit.png`, `docs/filters.png`_

Demo video: _add link_

## Known limitations
- No authentication; all expenses are shared in one list
- No pagination (fine for hundreds of records, not tens of thousands)
- Currency is fixed to INR
- No frontend automated tests (only manual testing of the UI)
- Dates are stored in UTC, so a date near midnight can display a day off in some time zones

## AI development experience – Code0
> **Fill this in honestly from your own Code0 sessions.** Use the template below; delete this note.

### 1. <Task, e.g. Designing the Mongoose schema>
- **Prompt/ask:**
- **How Code0 helped:**
- **What I verified myself:**
- **Outcome:**

### 2. <Task, e.g. Writing validation middleware>
- **Prompt/ask:**
- **How Code0 helped:**
- **What I verified myself:**
- **Outcome:**

### 3. <Task, e.g. Debugging / tests>
- **Prompt/ask:**
- **How Code0 helped:**
- **What I verified myself:**
- **Outcome:**
