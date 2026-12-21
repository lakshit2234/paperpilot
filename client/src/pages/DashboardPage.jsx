import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

const STAGES = ["draft", "submitted", "under_review", "revision", "accepted", "rejected"];

function Stat({ label, value }) {
  return (
    <div className="card" style={{ flex: 1, minWidth: 150, textAlign: "center" }}>
      <div style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--primary)" }}>
        {value}
      </div>
      <div className="muted">{label}</div>
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getStats().then(setStats).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p className="muted">Loading...</p>;

  const max = Math.max(1, ...STAGES.map((s) => stats.byStage[s] || 0));

  return (
    <div>
      <h2>Dashboard</h2>

      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        <Stat label="Papers" value={stats.totalPapers} />
        <Stat label="Submissions" value={stats.totalSubmissions} />
        <Stat label="Pending comments" value={stats.pendingComments} />
        <Stat
          label="Acceptance rate"
          value={stats.acceptanceRate === null ? "-" : `${stats.acceptanceRate}%`}
        />
      </div>

      <div className="card">
        <h3>Papers by stage</h3>
        {STAGES.map((s) => {
          const n = stats.byStage[s] || 0;
          return (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: 6 }}>
              <span style={{ width: 110 }} className="muted">{s}</span>
              <div style={{ flex: 1, background: "#e5e7eb", borderRadius: 6, height: 12 }}>
                <div
                  style={{
                    width: `${(n / max) * 100}%`,
                    height: "100%",
                    borderRadius: 6,
                    background: "var(--primary)",
                  }}
                />
              </div>
              <span style={{ width: 24, textAlign: "right" }}>{n}</span>
            </div>
          );
        })}
      </div>

      <div className="card">
        <h3>Upcoming deadlines</h3>
        {stats.upcomingDeadlines.length === 0 && (
          <p className="muted">No deadlines set.</p>
        )}
        {stats.upcomingDeadlines.map((d, i) => (
          <div key={i} style={{ marginBottom: 6 }}>
            <Link to={`/papers/${d.paperId}`}>{d.title}</Link>{" "}
            <span className="muted">· {d.venue} · </span>
            <span style={{ color: d.daysLeft < 0 ? "var(--danger)" : d.daysLeft <= 7 ? "var(--warn)" : "var(--ok)" }}>
              {d.daysLeft < 0 ? `${-d.daysLeft} day(s) overdue` : `${d.daysLeft} day(s) left`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}