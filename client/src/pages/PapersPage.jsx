import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

const STAGES = ["draft", "submitted", "under_review", "revision", "accepted", "rejected"];

const toList = (s) => s.split(",").map((x) => x.trim()).filter(Boolean);

export default function PapersPage() {
  const [papers, setPapers] = useState([]);
  const [q, setQ] = useState("");
  const [appliedQ, setAppliedQ] = useState("");
  const [stage, setStage] = useState("");
  const [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", abstract: "", authors: "", keywords: "" });

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams();
    if (appliedQ.trim()) params.set("q", appliedQ.trim());
    if (stage) params.set("stage", stage);
    const qs = params.toString();

    api
      .getPapers(qs ? `?${qs}` : "")
      .then((data) => {
        if (!cancelled) {
          setPapers(data);
          setError("");
        }
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [appliedQ, stage, reload]);

  const onSearch = (e) => {
    e.preventDefault();
    setAppliedQ(q);
    setReload((r) => r + 1);
  };

  const onCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.createPaper({
        title: form.title,
        abstract: form.abstract,
        authors: toList(form.authors),
        keywords: toList(form.keywords),
      });
      setForm({ title: "", abstract: "", authors: "", keywords: "" });
      setReload((r) => r + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>Papers</h2>

      <form className="card" onSubmit={onCreate}>
        <h3>New paper</h3>
        <input
          placeholder="Title *"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <textarea
          placeholder="Abstract"
          value={form.abstract}
          onChange={(e) => setForm({ ...form, abstract: e.target.value })}
        />
        <input
          placeholder="Authors (comma separated)"
          value={form.authors}
          onChange={(e) => setForm({ ...form, authors: e.target.value })}
        />
        <input
          placeholder="Keywords (comma separated)"
          value={form.keywords}
          onChange={(e) => setForm({ ...form, keywords: e.target.value })}
        />
        <button type="submit">Add paper</button>
      </form>

      <form className="card" onSubmit={onSearch} style={{ display: "flex", gap: "0.6rem" }}>
        <input
          placeholder="Search title..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ marginBottom: 0 }}
        />
        <select
          value={stage}
          onChange={(e) => setStage(e.target.value)}
          style={{ marginBottom: 0, maxWidth: 180 }}
        >
          <option value="">All stages</option>
          {STAGES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button type="submit">Search</button>
      </form>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && papers.length === 0 && <p className="muted">No papers found.</p>}

      {papers.map((p) => (
        <div className="card" key={p._id}>
          <Link to={`/papers/${p._id}`}><strong>{p.title}</strong></Link>{" "}
          <span className="badge">{p.stage}</span>
          <div className="muted">
            {p.submissions?.length || 0} submission(s)
            {p.authors?.length ? ` · ${p.authors.join(", ")}` : ""}
          </div>
        </div>
      ))}
    </div>
  );
}