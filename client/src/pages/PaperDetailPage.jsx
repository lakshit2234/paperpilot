import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api } from "../api.js";
import CommentsPanel from "../components/CommentsPanel.jsx";
const STAGES = ["draft", "submitted", "under_review", "revision", "accepted", "rejected"];
const SUB_STATUSES = ["submitted", "under_review", "revision", "accepted", "rejected", "withdrawn"];

const day = (d) => (d ? String(d).slice(0, 10) : "-");

export default function PaperDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [paper, setPaper] = useState(null);
  const [error, setError] = useState("");
  const [sub, setSub] = useState({ venue: "", submittedOn: "", deadline: "" });

  const load = async () => {
    try {
      setPaper(await api.getPaper(id));
      setError("");
    } catch (e) {
      setError(e.message);
    }
  };

    useEffect(() => {
    let cancelled = false;
    api
      .getPaper(id)
      .then((p) => {
        if (!cancelled) {
          setPaper(p);
          setError("");
        }
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);
  const run = async (fn) => {
    try {
      await fn();
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  const changeStage = (stage) => run(() => api.updatePaper(id, { stage }));

  const removePaper = async () => {
    if (!window.confirm("Delete this paper permanently?")) return;
    try {
      await api.deletePaper(id);
      navigate("/papers");
    } catch (e) {
      setError(e.message);
    }
  };

  const addSub = (e) => {
    e.preventDefault();
    const body = { venue: sub.venue, submittedOn: sub.submittedOn };
    if (sub.deadline) body.deadline = sub.deadline;
    run(async () => {
      await api.addSubmission(id, body);
      setSub({ venue: "", submittedOn: "", deadline: "" });
    });
  };

  const changeSubStatus = (subId, status) =>
    run(() => api.updateSubmission(id, subId, { status }));

  if (error && !paper) {
    return (
      <div>
        <p className="error">{error}</p>
        <Link to="/papers">Back to papers</Link>
      </div>
    );
  }
  if (!paper) return <p className="muted">Loading...</p>;

  return (
    <div>
      <Link to="/papers">&larr; Papers</Link>
      <h2>{paper.title}</h2>
      {error && <p className="error">{error}</p>}

      <div className="card">
        {paper.abstract && <p>{paper.abstract}</p>}
        <p className="muted">
          Authors: {paper.authors?.join(", ") || "-"} <br />
          Keywords: {paper.keywords?.join(", ") || "-"}
        </p>
        <label>
          Stage:{" "}
          <select
            value={paper.stage}
            onChange={(e) => changeStage(e.target.value)}
            style={{ width: "auto" }}
          >
            {STAGES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>{" "}
        <button className="danger" onClick={removePaper}>Delete paper</button>
      </div>

      <h3>Submissions</h3>

      <form className="card" onSubmit={addSub}>
        <input
          placeholder="Venue (journal / conference) *"
          value={sub.venue}
          onChange={(e) => setSub({ ...sub, venue: e.target.value })}
        />
        <label className="muted">Submitted on *</label>
        <input
          type="date"
          value={sub.submittedOn}
          onChange={(e) => setSub({ ...sub, submittedOn: e.target.value })}
        />
        <label className="muted">Revision deadline (optional)</label>
        <input
          type="date"
          value={sub.deadline}
          onChange={(e) => setSub({ ...sub, deadline: e.target.value })}
        />
        <button type="submit">Add submission</button>
      </form>

      {paper.submissions.length === 0 && <p className="muted">No submissions yet.</p>}

      {paper.submissions.map((s) => (
        <div className="card" key={s._id}>
          <strong>{s.venue}</strong>{" "}
          <span className="badge">{s.status}</span>
          <div className="muted">
            Submitted {day(s.submittedOn)} · Deadline {day(s.deadline)} ·{" "}
            {s.comments?.length || 0} comment(s)
          </div>
          <select
            value={s.status}
            onChange={(e) => changeSubStatus(s._id, e.target.value)}
            style={{ width: "auto", marginTop: "0.6rem" }}
          >
            {SUB_STATUSES.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
                    <CommentsPanel paperId={id} submission={s} onChanged={load} />
        </div>
      ))}
    </div>
  );
}