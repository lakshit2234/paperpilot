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

