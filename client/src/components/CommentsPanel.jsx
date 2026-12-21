import { useState } from "react";
import { api } from "../api.js";

const STATUSES = ["pending", "addressed", "rebutted"];

function CommentItem({ paperId, subId, c, onChanged }) {
  const [response, setResponse] = useState(c.response || "");
  const [status, setStatus] = useState(c.status);
  const [error, setError] = useState("");

  const save = async () => {
    setError("");
    try {
      await api.updateComment(paperId, subId, c._id, { response, status });
      onChanged();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="card" style={{ background: "#fafafa" }}>
      <strong>{c.reviewer}</strong>{" "}
      <span className="badge">{c.status}</span>
      <p>{c.comment}</p>
      <textarea
        placeholder="Your response to this comment..."
        value={response}
        onChange={(e) => setResponse(e.target.value)}
      />
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        style={{ width: "auto", marginRight: "0.6rem" }}
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <button onClick={save}>Save response</button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}

export default function CommentsPanel({ paperId, submission, onChanged }) {
  const [form, setForm] = useState({ reviewer: "", comment: "" });
  const [error, setError] = useState("");

  const comments = submission.comments || [];
  const done = comments.filter((c) => c.status !== "pending").length;
  const pct = comments.length ? Math.round((done / comments.length) * 100) : 0;

  const add = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.addComment(paperId, submission._id, form);
      setForm({ reviewer: "", comment: "" });
      onChanged();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ marginTop: "1rem" }}>
      <h4>Reviewer comments</h4>

      {comments.length > 0 && (
        <div style={{ marginBottom: "0.8rem" }}>
          <div className="muted">
            Revision progress: {done}/{comments.length} handled ({pct}%)
          </div>
          <div style={{ background: "#e5e7eb", borderRadius: 6, height: 10 }}>
            <div
              style={{
                width: `${pct}%`,
                height: "100%",
                borderRadius: 6,
                background: "var(--ok)",
              }}
            />
          </div>
        </div>
      )}

      {comments.map((c) => (
        <CommentItem
          key={c._id}
          paperId={paperId}
          subId={submission._id}
          c={c}
          onChanged={onChanged}
        />
      ))}

      <form onSubmit={add}>
        <input
          placeholder="Reviewer (e.g. Reviewer 1) *"
          value={form.reviewer}
          onChange={(e) => setForm({ ...form, reviewer: e.target.value })}
        />
        <textarea
          placeholder="Reviewer comment *"
          value={form.comment}
          onChange={(e) => setForm({ ...form, comment: e.target.value })}
        />
        <button type="submit">Add comment</button>
        {error && <p className="error">{error}</p>}
      </form>
    </div>
  );
}