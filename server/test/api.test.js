import { before, after, describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";
import app from "../src/app.js";

const ctx = {};

before(async () => {
  await mongoose.connect(process.env.MONGO_URI, { dbName: "paperpilot_test" });
  await mongoose.connection.db.dropDatabase();
});

after(async () => {
  await mongoose.connection.db.dropDatabase();
  await mongoose.disconnect();
});

// ---------------------------------------------------------------------------
// Health
// ---------------------------------------------------------------------------

describe("GET /api/health", () => {
  it("returns 200 with status ok", async () => {
    const res = await request(app).get("/api/health").expect(200);
    assert.deepEqual(res.body, { status: "ok" });
  });
});

// ---------------------------------------------------------------------------
// Papers
// ---------------------------------------------------------------------------

describe("POST /api/papers", () => {
  it("creates a paper (201)", async () => {
    const res = await request(app)
      .post("/api/papers")
      .send({ title: "Deep Learning Survey", stage: "draft" })
      .expect(201);
    assert.equal(res.body.title, "Deep Learning Survey");
    assert.equal(res.body.stage, "draft");
    ctx.paperId = res.body._id;
  });

  it("returns 400 without title", async () => {
    const res = await request(app)
      .post("/api/papers")
      .send({ abstract: "No title here" })
      .expect(400);
    assert.ok(res.body.message);
  });
});

describe("GET /api/papers", () => {
  it("filters by stage", async () => {
    await request(app)
      .post("/api/papers")
      .send({ title: "BERT Analysis", stage: "submitted" })
      .expect(201);

    const res = await request(app).get("/api/papers?stage=submitted").expect(200);
    assert.ok(res.body.length >= 1);
    assert.ok(res.body.every((p) => p.stage === "submitted"));
    assert.ok(res.body.some((p) => p.title === "BERT Analysis"));
  });

  it("filters by q (title search)", async () => {
    const res = await request(app).get("/api/papers?q=deep").expect(200);
    assert.ok(res.body.length >= 1);
    assert.ok(res.body.some((p) => p._id === ctx.paperId));
  });
});

describe("GET /api/papers/:id", () => {
  it("returns 400 for a bad ObjectId", async () => {
    await request(app).get("/api/papers/not-an-id").expect(400);
  });

  it("returns 404 for a valid but unknown ObjectId", async () => {
    const unknownId = new mongoose.Types.ObjectId();
    await request(app).get(`/api/papers/${unknownId}`).expect(404);
  });
});

describe("PUT /api/papers/:id", () => {
  it("updates stage", async () => {
    const res = await request(app)
      .put(`/api/papers/${ctx.paperId}`)
      .send({ stage: "under_review" })
      .expect(200);
    assert.equal(res.body.stage, "under_review");
  });
});

// ---------------------------------------------------------------------------
// Submissions
// ---------------------------------------------------------------------------

describe("POST /api/papers/:id/submissions", () => {
  it("creates a submission (201)", async () => {
    const res = await request(app)
      .post(`/api/papers/${ctx.paperId}/submissions`)
      .send({ venue: "NeurIPS", submittedOn: new Date().toISOString() })
      .expect(201);
    assert.equal(res.body.venue, "NeurIPS");
    ctx.subId = res.body._id;
  });
});

describe("PATCH /api/papers/:id/submissions/:subId", () => {
  it("updates submission status", async () => {
    const res = await request(app)
      .patch(`/api/papers/${ctx.paperId}/submissions/${ctx.subId}`)
      .send({ status: "under_review" })
      .expect(200);
    assert.equal(res.body.status, "under_review");
  });
});

// ---------------------------------------------------------------------------
// Comments
// ---------------------------------------------------------------------------

describe("POST /api/papers/:id/submissions/:subId/comments", () => {
  it("creates a comment (201) with status pending", async () => {
    const res = await request(app)
      .post(`/api/papers/${ctx.paperId}/submissions/${ctx.subId}/comments`)
      .send({ reviewer: "Reviewer 1", comment: "Needs more experiments" })
      .expect(201);
    assert.equal(res.body.status, "pending");
    ctx.commentId = res.body._id;
  });
});

describe("PATCH /api/papers/:id/submissions/:subId/comments/:commentId", () => {
  it("returns 400 when status=addressed and response is empty", async () => {
    const res = await request(app)
      .patch(
        `/api/papers/${ctx.paperId}/submissions/${ctx.subId}/comments/${ctx.commentId}`
      )
      .send({ status: "addressed" })
      .expect(400);
    assert.ok(res.body.message);
  });

  it("returns 200 when status=addressed with a response", async () => {
    const res = await request(app)
      .patch(
        `/api/papers/${ctx.paperId}/submissions/${ctx.subId}/comments/${ctx.commentId}`
      )
      .send({ status: "addressed", response: "We added experiments in Section 4" })
      .expect(200);
    assert.equal(res.body.status, "addressed");
  });
});

// ---------------------------------------------------------------------------
// Stats  (exact counts: 2 papers + 1 created below = 3; 1 fresh pending comment)
// ---------------------------------------------------------------------------

describe("GET /api/papers/stats", () => {
  before(async () => {
    const paperRes = await request(app)
      .post("/api/papers")
      .send({ title: "Stats Test Paper" })
      .expect(201);

    const subRes = await request(app)
      .post(`/api/papers/${paperRes.body._id}/submissions`)
      .send({ venue: "ICML", submittedOn: new Date().toISOString() })
      .expect(201);

    await request(app)
      .post(
        `/api/papers/${paperRes.body._id}/submissions/${subRes.body._id}/comments`
      )
      .send({ reviewer: "R2", comment: "Interesting work" })
      .expect(201);
  });

  it("returns correct totalPapers and pendingComments", async () => {
    const res = await request(app).get("/api/papers/stats").expect(200);
    assert.equal(res.body.totalPapers, 3);
    assert.equal(res.body.pendingComments, 1);
  });
});

// ---------------------------------------------------------------------------
// 404 fallthrough
// ---------------------------------------------------------------------------

describe("unknown route", () => {
  it("returns JSON 404 with a message", async () => {
    const res = await request(app).get("/api/does-not-exist").expect(404);
    assert.match(res.body.message, /Route not found/);
  });
});
