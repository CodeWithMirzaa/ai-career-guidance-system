import { useState, type FormEvent } from "react";
import { api } from "../services/api";
import {
  Header,
  State,
  useData,
  Notice,
  Empty,
  Field,
  date,
} from "../components/ui";
export function Counsellor() {
  const students = useData("/counsellor/students");
  const [selected, setSelected] = useState(""),
    [details, setDetails] = useState<any>(null),
    [error, setError] = useState(""),
    [body, setBody] = useState(""),
    [assessment, setAssessment] = useState(""),
    [busy, setBusy] = useState(false);
  async function load(id: string) {
    setError("");
    setDetails(null);
    setSelected(id);
    try {
      setDetails(await api(`/counsellor/students/${id}`));
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/counsellor/notes", "POST", {
        student_id: selected,
        assessment_id: assessment || null,
        body,
      });
      setBody("");
      await load(selected);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Header
        eyebrow="COUNSELLOR WORKSPACE"
        title="Human insight. Clearer possibilities."
        description="Review invited students and add professional guidance to their journey."
      />
      <State {...students} />
      {error && <Notice error>{error}</Notice>}
      {students.data?.length === 0 && (
        <Empty title="Your invitations will appear here">
          <p>
            Students must explicitly grant access before you can review their
            records.
          </p>
        </Empty>
      )}
      <div className="choices">
        {students.data?.map((s: any) => (
          <button
            className={selected === s.id ? "selected" : ""}
            onClick={() => void load(s.id)}
            key={s.id}
          >
            {s.full_name || "Student"}
          </button>
        ))}
      </div>
      {details && (
        <>
          <section className="card">
            <h2>{details.profile.full_name}</h2>
            <p>
              {details.profile.education_level} ·{" "}
              {details.profile.field_of_study} · GPA{" "}
              {details.profile.gpa ?? "Not provided"}
            </p>
            <p>{details.profile.bio}</p>
            <div className="grid three stats">
              <div>
                <strong>{details.assessments.length}</strong>
                <p>Assessments</p>
              </div>
              <div>
                <strong>{details.runs.length}</strong>
                <p>Recommendation runs</p>
              </div>
              <div>
                <strong>{details.notes.length}</strong>
                <p>Professional notes</p>
              </div>
            </div>
          </section>
          <h2 className="section-title">Assessment history & matches</h2>
          {details.runs.map((r: any) => (
            <details className="card" key={r.id}>
              <summary>{date(r.created_at)} · View career matches</summary>
              {[...r.recommendations]
                .sort((a: any, b: any) => b.score - a.score)
                .map((rec: any) => (
                  <div key={rec.id}>
                    <h3>
                      {rec.career_snapshot.title} — {rec.score}% match
                    </h3>
                    <p>{rec.factors.reasons.join(" ")}</p>
                  </div>
                ))}
            </details>
          ))}
          <form className="card" onSubmit={save}>
            <h2>Add a counselling note</h2>
            <Field label="Related assessment">
              <select
                value={assessment}
                onChange={(e) => setAssessment(e.target.value)}
              >
                <option value="">General profile note</option>
                {details.assessments.map((a: any) => (
                  <option value={a.id} key={a.id}>
                    {date(a.created_at)} · {a.status}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Your guidance">
              <textarea
                required
                maxLength={5000}
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </Field>
            <button className="primary" disabled={busy}>
              Save professional note
            </button>
          </form>
          {details.notes.map((n: any) => (
            <article className="card" key={n.id}>
              <small>{date(n.created_at)}</small>
              <p className="prewrap">{n.body}</p>
            </article>
          ))}
        </>
      )}
    </>
  );
}
