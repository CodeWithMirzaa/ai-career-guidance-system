import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  Target,
  TrendingUp,
  CheckCircle2,
  FileText,
} from "lucide-react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import {
  Header,
  State,
  Notice,
  Empty,
  Field,
  Score,
  useData,
  date,
} from "../components/ui";
import { AttributesForm } from "../components/AttributesForm";
export function Dashboard() {
  const { user } = useAuth();
  const runs = useData("/recommendations"),
    roads = useData("/roadmaps");
  const latest = runs.data?.[0],
    top =
      latest?.recommendations
        .sort((a: any, b: any) => b.score - a.score)
        .slice(0, 3) || [];
  const checks = [
    !!user.full_name,
    !!user.field_of_study,
    Object.values(user.skills).some((x: any) => x > 0),
    !!user.interests.length,
    !!user.personality.length,
  ];
  const complete = Math.round((checks.filter(Boolean).length / 5) * 100);
  const items = roads.data?.flatMap((r: any) => r.roadmap_items) || [];
  return (
    <>
      <Header
        title={`A clearer path, ${user.full_name.split(" ")[0] || "ahead"}.`}
        description="Every small step brings your next chapter closer."
        action={
          <Link className="primary" to="/app/assessment">
            Start assessment <ArrowUpRight size={16} />
          </Link>
        }
      />
      <section className="welcome-banner">
        <div>
          <span className="eyebrow">A FUTURE THAT FEELS LIKE YOU</span>
          <h2>
            Possibility starts with
            <br />
            understanding your strengths.
          </h2>
          <p>
            Bring your skills and interests together. Discover where they can
            take you.
          </p>
          <Link to="/app/profile">Complete your profile →</Link>
        </div>
        <div className="progress-circle">
          <strong>{complete}%</strong>
          <span>Profile complete</span>
        </div>
      </section>
      <div className="grid three stats">
        <div className="card stat">
          <Target />
          <span>Assessments completed</span>
          <strong>{runs.data?.length ?? "—"}</strong>
        </div>
        <div className="card stat">
          <BookOpen />
          <span>Learning roadmaps</span>
          <strong>{roads.data?.length ?? "—"}</strong>
        </div>
        <div className="card stat">
          <CheckCircle2 />
          <span>Milestones completed</span>
          <strong>
            {items.filter((x: any) => x.completed).length}
            <small> / {items.length}</small>
          </strong>
        </div>
      </div>
      <div className="section-title">
        <div>
          <h2>Your career matches</h2>
          <p>
            {latest
              ? `Based on your assessment from ${date(latest.created_at)}`
              : "Your interests today. Your possibilities tomorrow."}
          </p>
        </div>
        <Link to="/app/recommendations">View history →</Link>
      </div>
      <State {...runs} />
      {!runs.loading && !runs.error && !top.length && (
        <Empty title="Your next chapter is waiting">
          <p>
            Complete your first assessment to see personalised career matches.
          </p>
          <Link className="primary" to="/app/assessment">
            Find my matches
          </Link>
        </Empty>
      )}
      <div className="grid three">
        {top.map((r: any) => (
          <article className="card" key={r.id}>
            <span className="pill">{r.career_snapshot.industry}</span>
            <h3>{r.career_snapshot.title}</h3>
            <Score value={r.score} />
            <Link to="/app/recommendations">Explore this match →</Link>
          </article>
        ))}
      </div>
      <State loading={false} error={roads.error} />
      <div className="grid two quick">
        <Link className="card" to="/app/careers">
          <TrendingUp />
          <h3>Explore beyond the expected</h3>
          <p>Browse the career catalogue at your own pace.</p>
        </Link>
        <Link className="card" to="/app/reports">
          <FileText />
          <h3>Your progress, in one place</h3>
          <p>Save a report to discuss with your counsellor.</p>
        </Link>
      </div>
    </>
  );
}
export function Profile() {
  const { user, refresh } = useAuth(),
    catalog = useData("/catalog");
  const [value, setValue] = useState<any>({
    full_name: user?.full_name || "",
    contact: user?.contact || "",
    bio: user?.bio || "",
    education_level: user?.education_level || "secondary",
    field_of_study: user?.field_of_study || "",
    gpa: user?.gpa ?? null,
    skills: user?.skills || {},
    interests: user?.interests || [],
    personality: user?.personality || [],
    ...user,
  });
  const [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) {
      setValue((prev: any) => ({
        ...prev,
        full_name: user.full_name || "",
        contact: user.contact || "",
        bio: user.bio || "",
        education_level: user.education_level || "secondary",
        field_of_study: user.field_of_study || "",
        gpa: user.gpa ?? null,
        skills: user.skills || {},
        interests: user.interests || [],
        personality: user.personality || [],
      }));
    }
  }, [user]);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const payload = {
        full_name: value.full_name || "",
        education_level: value.education_level || "secondary",
        field_of_study: value.field_of_study || "",
        gpa: value.gpa !== null && value.gpa !== undefined && value.gpa !== "" ? Number(value.gpa) : null,
        skills: value.skills || {},
        interests: value.interests || [],
        personality: value.personality || [],
        bio: value.bio || "",
        contact: value.contact || "",
      };
      await api("/profile", "PUT", payload);
      await refresh();
      setMessage("Profile saved. Your learning roadmaps have been refreshed.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Header
        title="Start with you."
        description="Your strengths, experience and interests shape your guidance."
      />
      <State {...catalog} />
      {error && <Notice error>{error}</Notice>}
      {message && <Notice>{message}</Notice>}
      {catalog.data && (
        <form className="card form-stack" onSubmit={save}>
          <div className="grid two">
            <Field label="Full name">
              <input
                required
                value={value.full_name}
                onChange={(e) =>
                  setValue({ ...value, full_name: e.target.value })
                }
              />
            </Field>
            <Field label="Contact (optional)">
              <input
                value={value.contact}
                onChange={(e) =>
                  setValue({ ...value, contact: e.target.value })
                }
              />
            </Field>
          </div>
          <AttributesForm
            value={value}
            onChange={setValue}
            catalog={catalog.data}
          />
          <Field label="A little about you">
            <textarea
              value={value.bio}
              maxLength={1000}
              onChange={(e) => setValue({ ...value, bio: e.target.value })}
            />
          </Field>
          <button className="primary" disabled={busy}>
            {busy ? "Saving…" : "Save profile"}
          </button>
        </form>
      )}
    </>
  );
}
export function Assessment() {
  const catalog = useData("/catalog"),
    navigate = useNavigate();
  const [attempt, setAttempt] = useState<any>(null),
    [status, setStatus] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const pending = useRef<Promise<any>>(Promise.resolve());
  const dirty = useRef(false);
  useEffect(() => {
    api("/assessments", "POST")
      .then(setAttempt)
      .catch((e) => setError(e.message));
  }, []);
  function persist(a: any) {
    setStatus("Saving…");
    pending.current = pending.current
      .catch(() => {})
      .then(() =>
        api(`/assessments/${a.id}`, "PUT", {
          step: a.step,
          answers: a.answers,
        }),
      );
    pending.current.then(
      () => setStatus("Progress saved"),
      (e) => {
        setStatus("Save failed");
        setError(e.message);
      },
    );
    return pending.current;
  }
  useEffect(() => {
    if (!attempt || !dirty.current) return;
    const t = setTimeout(() => void persist(attempt), 600);
    return () => clearTimeout(t);
  }, [attempt]);
  function change(answers: any) {
    dirty.current = true;
    setAttempt({ ...attempt, answers });
  }
  async function step(delta: number) {
    setError("");
    if (
      delta > 0 &&
      attempt.step === 0 &&
      (!attempt.answers.field_of_study || !attempt.answers.field_of_study.trim())
    ) {
      setError("Please select your academic programme / stream.");
      return;
    }
    const a = { ...attempt, step: attempt.step + delta };
    setAttempt(a);
    await persist(a).catch(() => {});
  }
  async function submit() {
    setBusy(true);
    setError("");
    try {
      await persist(attempt);
      await api(`/assessments/${attempt.id}/submit`, "POST", {});
      navigate("/app/recommendations");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Header
        title="A little reflection. A clearer direction."
        description="There are no right or wrong answers. Choose what feels true to you."
      />
      <State {...catalog} />
      {error && <Notice error>{error}</Notice>}
      {attempt && catalog.data && (
        <div className="card assessment">
          <div className="steps">
            {["Background", "Skills", "Interests", "Work style"].map((s, i) => (
              <span className={attempt.step === i ? "current" : ""} key={s}>
                {i + 1}
                <small>{s}</small>
              </span>
            ))}
          </div>
          <div className="progress">
            <i style={{ width: `${(attempt.step + 1) * 25}%` }} />
          </div>
          <span className="eyebrow">STEP {attempt.step + 1} OF 4</span>
          <h2>
            {attempt.step === 1 && attempt.answers?.field_of_study
              ? `What can you do in ${attempt.answers.field_of_study}?`
              : attempt.question_snapshot?.find(
                  (q: any) => q.position === attempt.step,
                )?.prompt ||
                [
                  "Tell us about your education & programme",
                  "What can you do today?",
                  "What sparks your curiosity?",
                  "What brings out your best?",
                ][attempt.step]}
          </h2>
          <AttributesForm
            value={attempt.answers}
            onChange={change}
            catalog={catalog.data}
            step={attempt.step}
          />
          <div className="assessment-nav">
            <button
              disabled={attempt.step === 0 || busy}
              onClick={() => void step(-1)}
            >
              Back
            </button>
            <small role="status">
              {status || "Draft ready — resume anytime"}
            </small>
            {attempt.step < 3 ? (
              <button
                className="primary"
                disabled={busy}
                onClick={() => void step(1)}
              >
                Continue →
              </button>
            ) : (
              <button
                className="primary"
                disabled={busy}
                onClick={() => void submit()}
              >
                {busy ? "Finding your matches…" : "Discover my matches"}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
export function Recommendations() {
  const runs = useData("/recommendations"),
    navigate = useNavigate();
  const [selected, setSelected] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const run = runs.data?.find((r: any) => r.id === selected) || runs.data?.[0];
  async function roadmap(id: string) {
    setBusy(true);
    try {
      await api("/roadmaps", "POST", { career_id: id });
      navigate("/app/roadmaps");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Header
        title="Possibilities that fit you."
        description="Understand your matches, then choose the path you want to explore."
      />
      <State {...runs} />
      {error && <Notice error>{error}</Notice>}
      {run ? (
        <>
          <div className="toolbar">
            <Field label="Assessment history">
              <select
                value={run.id}
                onChange={(e) => setSelected(e.target.value)}
              >
                {runs.data.map((r: any) => (
                  <option value={r.id} key={r.id}>
                    {date(r.created_at)} · {r.id.slice(0, 8)}
                  </option>
                ))}
              </select>
            </Field>
            <span className="hint">
              Rule-based {run.settings_snapshot.rule_weight * 100}% + Similarity{" "}
              {run.settings_snapshot.cosine_weight * 100}%
            </span>
          </div>
          <Notice>
            Match scores describe alignment with your answers. They are not
            probabilities of career success.
          </Notice>
          <div className="form-stack">
            {[...run.recommendations]
              .sort((a: any, b: any) => b.score - a.score)
              .map((r: any, i: number) => (
                <article className="card recommendation" key={r.id}>
                  <div className="recommendation-top">
                    <div>
                      <span className="eyebrow">
                        MATCH {String(i + 1).padStart(2, "0")} ·{" "}
                        {r.career_snapshot.industry}
                      </span>
                      <h2>{r.career_snapshot.title}</h2>
                      <p>{r.career_snapshot.description}</p>
                    </div>
                    <Score value={r.score} />
                  </div>
                  <div className="grid two">
                    <div>
                      <h4>Why this match</h4>
                      <ul>
                        {r.factors.reasons.map((x: string) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4>Your next skills</h4>
                      <div className="tags">
                        {r.factors.missing.map((s: any) => (
                          <span key={s.skill_id}>
                            {s.skills?.name}
                            {s.essential ? " · Essential" : ""}
                          </span>
                        ))}
                      </div>
                      <p className="hint">
                        Rule score {r.rule_score.toFixed(1)} · Similarity{" "}
                        {r.cosine_score.toFixed(1)} · Penalty{" "}
                        {r.factors.components.penalty}
                      </p>
                      <p className="hint">
                        Education:{" "}
                        {r.career_snapshot.education_levels.join(", ")} ·{" "}
                        {r.career_snapshot.academic_fields.join(", ")}
                      </p>
                      <p className="hint">
                        {r.career_snapshot.salary_min != null
                          ? `${r.career_snapshot.salary_currency} ${r.career_snapshot.salary_min}–${r.career_snapshot.salary_max}`
                          : "Salary: verified data not available"}{" "}
                        · Growth: {r.career_snapshot.growth || "not reviewed"}
                      </p>
                    </div>
                  </div>
                  <button
                    className="secondary"
                    disabled={busy}
                    onClick={() => void roadmap(r.career_id)}
                  >
                    Build my roadmap →
                  </button>
                </article>
              ))}
          </div>
        </>
      ) : (
        !runs.loading &&
        !runs.error && (
          <Empty title="Your matches will appear here">
            <Link className="primary" to="/app/assessment">
              Take an assessment
            </Link>
          </Empty>
        )
      )}
    </>
  );
}
export function Roadmaps() {
  const roads = useData("/roadmaps");
  const [error, setError] = useState("");
  const [syncing, setSyncing] = useState<string | null>(null);
  async function toggle(id: string, value: boolean) {
    try {
      await api(`/roadmaps/items/${id}`, "PATCH", { completed: value });
      await roads.reload();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function resync(careerId: string) {
    try {
      setSyncing(careerId);
      setError("");
      await api("/roadmaps", "POST", { career_id: careerId });
      await roads.reload();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSyncing(null);
    }
  }
  return (
    <>
      <Header
        title="Turn direction into progress."
        description="A practical learning plan, one milestone at a time."
      />
      <State {...roads} />
      {error && <Notice error>{error}</Notice>}
      {roads.data?.length === 0 && (
        <Empty title="Choose a career to begin">
          <Link to="/app/careers">Explore careers →</Link>
        </Empty>
      )}
      {roads.data?.map((r: any) => (
        <section className="card roadmap" key={r.id}>
          <span className="eyebrow">YOUR LEARNING PATH</span>
          <h2>{r.careers.title}</h2>
          <p>
            {r.roadmap_items.filter((i: any) => i.completed).length} of{" "}
            {r.roadmap_items.length} milestones complete · Approx.{" "}
            {r.roadmap_items
              .filter((i: any) => !i.completed)
              .reduce((n: number, i: any) => n + i.weeks, 0)}{" "}
            weeks remaining at your own pace
          </p>
          {r.roadmap_items.length === 0 && (
            <Notice>
              No milestones loaded yet.{" "}
              <button
                className="link-btn"
                disabled={syncing === r.career_id}
                onClick={() => void resync(r.career_id)}
              >
                {syncing === r.career_id ? "Refreshing…" : "Refresh milestones →"}
              </button>
            </Notice>
          )}
          {r.roadmap_items
            .sort((a: any, b: any) => a.position - b.position)
            .map((item: any) => (
              <div className="milestone" key={item.id}>
                <input
                  aria-label={`Complete ${item.title}`}
                  type="checkbox"
                  checked={item.completed}
                  onChange={(e) => void toggle(item.id, e.target.checked)}
                />
                <div>
                  <h3>
                    {item.title}{" "}
                    {item.essential && <span className="pill">Essential</span>}
                  </h3>
                  <p>{item.project}</p>
                  <div className="tags">
                    {item.resources.map((rs: any) => (
                      <a
                        href={rs.url}
                        target="_blank"
                        rel="noreferrer"
                        key={rs.id}
                      >
                        {rs.title} ↗
                      </a>
                    ))}
                  </div>
                  <small>
                    Suggested time: {item.weeks} weeks · Estimate, not a
                    guarantee
                  </small>
                </div>
              </div>
            ))}
        </section>
      ))}
    </>
  );
}
export function Counselling() {
  const list = useData("/counsellors"),
    permissions = useData("/permissions"),
    notes = useData("/notes");
  const [error, setError] = useState("");
  async function change(id: string, exists: boolean) {
    try {
      await api(
        exists ? `/permissions/${id}` : "/permissions",
        exists ? "DELETE" : "POST",
        exists ? undefined : { counsellor_id: id },
      );
      await permissions.reload();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <>
      <Header
        title="Guidance is better together."
        description="Choose who can review your profile, assessments and recommendations."
      />
      <Notice>
        Granting access shares your saved student records. You can revoke future
        access at any time; existing counselling notes remain in your history.
      </Notice>
      <State {...list} />
      <State loading={false} error={permissions.error || notes.error} />
      {error && <Notice error>{error}</Notice>}
      <div className="grid two">
        {list.data?.map((c: any) => {
          const allowed = permissions.data?.some(
            (x: any) => x.counsellor_id === c.id,
          );
          return (
            <div className="card" key={c.id}>
              <h3>{c.full_name || "Career counsellor"}</h3>
              <p>Professional career guidance</p>
              <button
                disabled={!permissions.data}
                className={allowed ? "secondary" : "primary"}
                onClick={() => void change(c.id, allowed)}
              >
                {allowed ? "Revoke access" : "Grant access"}
              </button>
            </div>
          );
        })}
      </div>
      {list.data?.length === 0 && (
        <Empty title="No counsellors available yet">
          <p>Your administrator can authorise a counsellor account.</p>
        </Empty>
      )}
      <h2 className="section-title">Counselling notes</h2>
      {notes.data?.map((n: any) => (
        <div className="card" key={n.id}>
          <small>{date(n.created_at)}</small>
          <p className="prewrap">{n.body}</p>
        </div>
      ))}
    </>
  );
}
