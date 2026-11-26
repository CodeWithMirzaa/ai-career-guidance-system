import { useState } from "react";
import { Header, State, useData, Notice, Empty, date } from "../components/ui";
import { api } from "../services/api";
export function Reports() {
  const reports = useData("/reports"),
    runs = useData("/recommendations");
  const [selected, setSelected] = useState<any>(null),
    [runId, setRunId] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function create() {
    setBusy(true);
    try {
      const r = await api("/reports", "POST", {
        run_id: runId || runs.data?.[0]?.id,
      });
      setSelected(r);
      await reports.reload();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Header
        title="Your journey, thoughtfully recorded."
        description="Create a snapshot to share with a parent, mentor or career counsellor."
      />
      <State {...reports} />
      {error && <Notice error>{error}</Notice>}
      <State loading={false} error={runs.error} />
      <div className="toolbar">
        <select
          aria-label="Assessment to report"
          value={runId || runs.data?.[0]?.id || ""}
          onChange={(e) => setRunId(e.target.value)}
        >
          {!runs.data?.length && <option>No completed assessments</option>}
          {runs.data?.map((r: any) => (
            <option key={r.id} value={r.id}>
              {date(r.created_at)} · {r.id.slice(0, 8)}
            </option>
          ))}
        </select>
        <button
          className="primary"
          disabled={!runs.data?.length || busy}
          onClick={() => void create()}
        >
          {busy ? "Creating…" : "Create report"}
        </button>
      </div>
      <div className="grid two">
        {reports.data?.map((r: any) => (
          <button
            className="card report-card"
            key={r.id}
            onClick={() => setSelected(r)}
          >
            <h3>{r.title}</h3>
            <p>{date(r.created_at)} · Open report →</p>
          </button>
        ))}
      </div>
      {reports.data?.length === 0 && (
        <Empty title="No reports yet">
          <p>Complete an assessment, then create your first saved report.</p>
        </Empty>
      )}
      {selected && (
        <>
          <div className="toolbar">
            <h2>Report preview</h2>
            <button className="secondary" onClick={() => window.print()}>
              Print / Save as PDF
            </button>
          </div>
          <article className="card printable">
            <span className="eyebrow">
              CAREER COMPASS · PERSONAL GUIDANCE REPORT
            </span>
            <h1>{selected.payload.name}</h1>
            <p>
              Report generated {date(selected.created_at)} · Assessment{" "}
              {date(selected.payload.run.created_at)}
            </p>
            <h2>Career matches</h2>
            <p>
              Scores indicate alignment with supplied information. They are not
              calibrated probabilities.
            </p>
            {[...selected.payload.run.recommendations]
              .sort((a: any, b: any) => b.score - a.score)
              .map((r: any) => (
                <section key={r.id}>
                  <h3>
                    {r.career_snapshot.title} — {r.score}% match
                  </h3>
                  <p>{r.factors.reasons.join(" ")}</p>
                  <p>
                    Rule score: {r.rule_score.toFixed(2)} · Cosine:{" "}
                    {r.cosine_score.toFixed(2)}
                  </p>
                </section>
              ))}
            <h2>Learning roadmap snapshot</h2>
            {selected.payload.roadmaps.length === 0 && (
              <p>No roadmaps were saved when this report was generated.</p>
            )}
            {selected.payload.roadmaps.map((r: any) => (
              <section key={r.id}>
                <h3>{r.careers.title}</h3>
                <ul>
                  {r.roadmap_items.map((i: any) => (
                    <li key={i.id}>
                      {i.title} — {i.completed ? "Completed" : "To do"} ·{" "}
                      {i.weeks} weeks
                      <br />
                      {i.project}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <p className="hint">
              Engine {selected.payload.run.engine_version} · Settings version{" "}
              {selected.payload.run.settings_snapshot.version}. Learning
              timelines are estimates.
            </p>
          </article>
        </>
      )}
    </>
  );
}
