# Code0 development log

AI-assisted tasks done with the Code0 VS Code extension (asks-first mode: plan, review, approve). Each entry says what Code0 did, what I checked myself, and the outcome.

## 1. Code review of server skeleton

**Prompt (summary):** Asked Code0 to review `server/src` for bugs, missing error handling and security issues, without editing any file.

**How Code0 helped:** Found a missing `MONGO_URI` guard, an unhandled error on `listen`, and no global error handler.

**What I verified independently:**
- Code0 claimed Express 5 sends no default 404 and requests hang. I ran `curl.exe -i` on an unknown route and got `404 Not Found` immediately. The claim was wrong.
- Rejected its suggestions for rate limiting, helmet and graceful shutdown (out of scope for this app).

**Outcome:** Added the `MONGO_URI` guard, a JSON 404 handler and a central error handler in the error-handling step.

## 2. Paper schema generation

**Prompt (summary):** Asked Code0 for a `Paper` schema with embedded submissions and reviewer comments.

**How Code0 helped:** Generated the nested schema quickly and asked me about enum choices.

**What I verified independently:**
- It set `_id: false` on subdocuments. I removed that, because comments and submissions must be updated by id.
- Its submission status enum lacked `under_review` and `revision`. I replaced it with my own list.
- I added `required`, `trim` and defaults myself.

**Outcome:** Loaded the schema in Node and the path list was correct.

## 3. Nested submission endpoints

**Prompt (summary):** Asked Code0 to plan, then add `POST` and `PATCH` submission endpoints nested under `/api/papers/:id`, using `mergeParams`, field whitelisting and 404 handling.

**How Code0 helped:** Plan-first workflow. It used subdocument `.id()` lookup and `paper.save()` so validators run.

**What I verified independently:**
- Reviewed the diff for the field whitelist and 404 handling.
- Tested create and update with PowerShell.
- Found two problems: an invalid status returned 500, and malformed JSON leaked a stack trace with local paths.

**Outcome:** Endpoints worked. The 500 and the stack-trace leak were fixed in the error-handling step (validation errors and bad JSON now return 400, server errors return a generic message).

## 4. API integration tests

**Prompt (summary):** Write supertest + node:test integration tests for all endpoints, using a separate `paperpilot_test` database so real data is never touched. Show a plan first.

**How Code0 helped:** Produced a 15-test plan and `server/test/api.test.js` covering health, create/validate, filter/search, bad and unknown ids, update, submissions, comments (including the empty-response rule), stats counts and the JSON 404.

**What I verified independently:**
- Read the plan before approving. Checked it connects with `dbName: "paperpilot_test"` and drops only that database.
- Requested one change: also drop the DB in `before`, so leftovers from a crashed run cannot break the exact counts in the stats test.
- `npm test` first failed: Node 24 does not accept a bare `test/` folder argument. I fixed the script to use the glob `test/*.test.js`.
- Mongoose printed a deprecation warning for `{ new: true }`. I changed it to `returnDocument: "after"` in `updatePaper`.
- After the run, the dashboard still showed my real papers, so test and real data are isolated.

**Outcome:** 15/15 passing, also from a fresh clone. Known limitation: tests share ids through a `ctx` object, so they depend on order and one early failure cascades.