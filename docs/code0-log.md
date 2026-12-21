## 1. Code review of server skeleton
- Prompt: asked Code0 to review server/src for bugs, missing error handling, security (no edits).
- Helped: found missing MONGO_URI guard, unhandled listen error, no global error handler.
- Verified myself: Code0 claimed Express 5 sends no default 404 and requests hang. Ran curl.exe -i on an unknown route: got 404 Not Found immediately. Claim was wrong.
- Rejected: rate limiting, helmet, graceful shutdown (out of scope for this app).
- Outcome: will add URI guard, JSON 404 and error handlers in the error-handling step.


## 2. Paper schema generation
- Prompt: asked Code0 for Paper schema with embedded submissions and reviewer comments.
- Helped: generated schema fast, asked about enum choices.
- Verified/changed: it set _id:false on subdocs. Removed, because comments must be updated by id. Its submission status enum lacked under_review/revision. Replaced with my own list. Added required/trim/defaults.
- Outcome: loaded schema in node, paths listed correctly.


## 3. Nested submission endpoints
- Prompt: asked Code0 to plan then add POST/PATCH submission endpoints nested under /api/papers/:id with mergeParams, whitelisting, 404s.
- Helped: plan-first workflow, used subdocument .id() lookup and paper.save() so validators run.
- Verified myself: reviewed diff for field whitelist and 404 handling. Tested create + update with PowerShell. Found invalid status returns 500 and a request with malformed JSON leaked a stack trace with local paths. Planned fix in error-handler step.
- Outcome: endpoints work; error handling pending.

## Task 4: API integration tests

**Prompt (summary):** Write supertest + node:test integration tests for all endpoints, using a separate `paperpilot_test` database so real data is never touched. Show a plan first.

**How Code0 helped:** Produced a 15-test plan and `server/test/api.test.js` covering health, create/validate, filter/search, bad and unknown ids, update, submissions, comments (including the empty-response rule), stats counts and the JSON 404.

**What I verified independently:**
- Read the plan before approving. Checked it connects with `dbName: "paperpilot_test"` and drops only that database.
- Requested one change: also drop the DB in `before`, so leftovers from a crashed run cannot break the exact counts in the stats test.
- `npm test` first failed: Node 24 does not accept a bare `test/` folder argument. I fixed the script to use the glob `test/*.test.js`.
- Mongoose printed a deprecation warning for `{ new: true }`. I changed it to `returnDocument: "after"` in `updatePaper`.
- After the run, the dashboard still showed my 2 real papers, so test and real data are isolated.

**Outcome:** 15/15 passing. Known limitation: tests share ids through a `ctx` object, so they depend on order and one early failure cascades.