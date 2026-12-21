# PaperPilot

Track research papers through journal and conference submissions, log every reviewer comment, write responses, and see revision progress and deadlines at a glance.

Built as a MERN assessment project for Frigga Cloud Labs.

## Why this exists

When a paper goes through peer review, one paper can be submitted to several venues, and each review round brings many reviewer comments. Researchers usually track this in scattered notes. PaperPilot keeps papers, submissions, reviewer comments, responses and deadlines in one place.

## Features

- Paper library with stage tracking (draft, submitted, under review, revision, accepted, rejected)
- Search by title and filter by stage
- Multiple submissions per paper (venue, submitted date, revision deadline, status)
- Reviewer comments per submission with your written response and a status (pending, addressed, rebutted)
- Revision progress bar: share of reviewer comments already handled
- Dashboard: totals, papers by stage, pending comments, acceptance rate, upcoming deadlines with overdue and days-left colours
- Server-side validation and consistent JSON error responses
- 15 API integration tests on an isolated test database

## Screenshots

| Dashboard | Papers | Paper detail |
|---|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Papers](docs/screenshots/papers.png) | ![Detail](docs/screenshots/detail.png) |

## Tech stack

| Layer | Technology |
|---|---|
| Database | MongoDB Atlas, Mongoose 9 |
| Backend | Node.js 24, Express 5 (ES modules) |
| Frontend | React, Vite, React Router |
| Tests | node:test, Supertest |

## Architecture

```
React (Vite, :5173)  --/api proxy-->  Express (:5000)  -->  Mongoose  -->  MongoDB Atlas
```

- **Data model:** one `Paper` document embeds its `submissions[]`, and each submission embeds its `comments[]`. Submissions and comments only make sense inside their paper and are always read together, so embedding gives one query per paper and atomic updates. Trade-off: a very large paper history could approach MongoDB's 16 MB document limit, which is unrealistic here.
- **Backend layers:** routes, then controllers, then models. Middleware handles ObjectId validation and central error handling.
- **Error handling:** Mongoose validation errors, bad ids and broken JSON return 400 with a clear message. Unknown routes return JSON 404. Server errors return a generic 500 and never expose stack traces.
- **Security basics:** request bodies are whitelisted field by field (no mass assignment), search input is regex-escaped, secrets stay in an untracked `.env`.
- **Frontend:** pages for dashboard, paper list and paper detail. A small `api.js` helper centralizes fetch and error handling. Vite proxies `/api` to the backend, so no CORS setup is needed in development.

## API

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/papers?stage=&q=` | List papers, filter by stage, search by title |
| POST | `/api/papers` | Create paper |
| GET | `/api/papers/stats` | Dashboard summary |
| GET / PUT / DELETE | `/api/papers/:id` | Read, update, delete paper |
| POST | `/api/papers/:id/submissions` | Add submission |
| PATCH | `/api/papers/:id/submissions/:subId` | Update submission |
| POST | `/api/papers/:id/submissions/:subId/comments` | Add reviewer comment |
| PATCH | `/api/papers/:id/submissions/:subId/comments/:commentId` | Update response or status |

Rule: a comment cannot be marked `addressed` or `rebutted` with an empty response (400).

## Setup

Requirements: Node.js 20+ and a MongoDB Atlas free cluster (or any MongoDB URI).

```bash
git clone https://github.com/lakshit2234/paperpilot.git
cd paperpilot

# backend
cd server
npm install
cp .env.example .env      # then put your MONGO_URI in .env
npm run dev               # http://localhost:5000

# frontend (second terminal)
cd client
npm install
npm run dev               # http://localhost:5173
```

On Windows PowerShell use `Copy-Item .env.example .env`.

### Run tests

```bash
cd server
npm test
```

Tests use the database name `paperpilot_test` on the same cluster and drop it afterwards. Your real `paperpilot` data is never touched.

## Project structure

```
PaperPilot/
  client/            React app (pages, components, api helper)
  server/
    src/             app, server, config, models, controllers, routes, middleware
    test/            API integration tests
  docs/
    code0-log.md     AI-assisted development log
    screenshots/
```

## AI development experience (Code0)

I used the Code0 VS Code extension for four focused tasks, always in "asks first" mode (plan, then approve). I read every plan and every diff before accepting. Full details, including prompts and what I verified, are in [docs/code0-log.md](docs/code0-log.md).

1. **Code review of the backend skeleton.** Useful second pair of eyes. One claim was wrong: it said Express 5 hangs on unknown routes. I disproved it with `curl -i` (immediate 404), logged it, and kept my own handler.
2. **Mongoose schema.** Generated nested schemas fast. I corrected `_id: false` on subdocuments (I need subdocument ids for updates) and a too-small status enum.
3. **Submission endpoints.** Generated create and update handlers. I reviewed the field whitelisting and tested the endpoints by hand.
4. **API integration tests.** Generated a 15-test suite. I verified it only touches a separate test database, added a cleanup step, fixed a Node 24 test-runner argument issue and a Mongoose deprecation warning.

Other tools: I also used a general-purpose AI assistant (Claude) for project planning and for the frontend and remaining backend code. I ran, tested and can explain every part.

## Known limitations

- Single user, no authentication
- No pagination on the paper list
- Tests share ids through a context object, so they depend on order
- No frontend tests
- Not deployed; runs locally

## Possible next steps

Authentication, export of a reviewer-response letter, email reminders for deadlines, pagination.