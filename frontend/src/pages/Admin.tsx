import { useState, type FormEvent } from "react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import {
  Header,
  State,
  useData,
  Notice,
  Field,
  Empty,
  date,
} from "../components/ui";
import { preferences } from "../components/AttributesForm";
export function AdminDashboard() {
  const stats = useData("/admin/analytics"),
    catalog = useData("/catalog");
  const data = stats.data;
  return (
    <>
      <Header
        eyebrow="ADMIN WORKSPACE"
        title="A view of the bigger picture."
        description="Real platform activity to help you support better guidance."
        action={
          <button className="secondary" onClick={() => window.print()}>
            Print analytics / PDF
          </button>
        }
      />
      <State {...stats} />
      {data && (
        <div className="admin-print">
          <div className="grid three stats">
            {[
              ["Registered users", data.users],
              ["Students", data.students],
              ["Counsellors", data.counsellors],
              ["Career catalogue", data.careers],
              ["Assessments", data.assessments],
              ["Submitted", data.submitted],
            ].map(([label, n]) => (
              <article className="card stat" key={label}>
                <span>{label}</span>
                <strong>{n}</strong>
              </article>
            ))}
          </div>
          <div className="grid two">
            <section className="card">
              <h2>Assessment completion</h2>
              <strong className="big-number">
                {data.assessments
                  ? Math.round((data.submitted / data.assessments) * 100)
                  : 0}
                %
              </strong>
              <p>
                {data.submitted} submitted of {data.assessments} attempts
              </p>
              <div className="progress">
                <i
                  style={{
                    width: `${data.assessments ? (data.submitted / data.assessments) * 100 : 0}%`,
                  }}
                />
              </div>
            </section>
            <section className="card">
              <h2>Popular assessment interests</h2>
              {catalog.data?.interests
                .map((i: any) => ({
                  name: i.name,
                  count: data.interests.filter((id: string) => id === i.id)
                    .length,
                }))
                .sort((a: any, b: any) => b.count - a.count)
                .map((i: any) => (
                  <p className="row" key={i.name}>
                    <span>{i.name}</span>
                    <strong>{i.count}</strong>
                  </p>
                ))}
            </section>
          </div>
          <section className="card">
            <h2>Recent engagement</h2>
            <p>
              {data.runs} recommendation runs · {data.notes} counselling notes
            </p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Activity</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {data.events.slice(0, 50).map((e: any, i: number) => (
                    <tr key={i}>
                      <td>{e.event.replaceAll("_", " ")}</td>
                      <td>{date(e.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!data.events.length && <p>No recorded activity yet.</p>}
          </section>
        </div>
      )}
    </>
  );
}
export function Users() {
  const users = useData("/admin/users"),
    { user } = useAuth();
  const [q, setQ] = useState(""),
    [error, setError] = useState("");
  async function update(u: any, change: any) {
    try {
      await api(`/admin/users/${u.id}`, "PATCH", {
        role: u.role,
        active: u.active,
        ...change,
      });
      await users.reload();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <>
      <Header
        title="People behind the progress."
        description="Manage student, counsellor and administrator permissions."
      />
      <Notice>
        To add a counsellor, ask them to register and verify their email, then
        authorise their role here. Public signup always creates a Student.
      </Notice>
      <State {...users} />
      {error && <Notice error>{error}</Notice>}
      <input
        aria-label="Search users"
        placeholder="Search by name or role…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Account status</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.data
              ?.filter((u: any) =>
                `${u.full_name} ${u.role}`
                  .toLowerCase()
                  .includes(q.toLowerCase()),
              )
              .map((u: any) => (
                <tr key={u.id}>
                  <td>
                    {u.full_name || "Unnamed user"}
                    {u.id === user.id ? " (you)" : ""}
                  </td>
                  <td>
                    <select
                      aria-label={`Role for ${u.full_name}`}
                      disabled={u.id === user.id}
                      value={u.role}
                      onChange={(e) => void update(u, { role: e.target.value })}
                    >
                      {["student", "counsellor", "admin"].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <button
                      disabled={u.id === user.id}
                      onClick={() => void update(u, { active: !u.active })}
                    >
                      {u.active ? "Active — disable" : "Inactive — activate"}
                    </button>
                  </td>
                  <td>{date(u.created_at)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
const blank = {
  title: "",
  description: "",
  industry: "",
  active: true,
  academic_fields: [],
  education_levels: ["bachelor"],
  personality: [],
  growth: null,
  salary_min: null,
  salary_max: null,
  salary_currency: null,
  salary_source: null,
  salary_reviewed_at: null,
  skills: [],
  interests: [],
} as any;
export function CareerAdmin() {
  const careers = useData("/admin/careers"),
    catalog = useData("/catalog");
  const [edit, setEdit] = useState<any>(null),
    [id, setId] = useState<string | null>(null),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [q, setQ] = useState("");
  function select(c: any) {
    setId(c.id);
    setEdit({
      ...blank,
      ...Object.fromEntries(
        Object.keys(blank).map((k) => [k, c[k] ?? blank[k]]),
      ),
      skills: c.career_skills.map((s: any) => ({
        skill_id: s.skill_id,
        target_level: s.target_level,
        essential: s.essential,
      })),
      interests: c.career_interests.map((i: any) => i.interest_id),
    });
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api(
        id ? `/admin/careers/${id}` : "/admin/careers",
        id ? "PUT" : "POST",
        edit,
      );
      setEdit(null);
      setMessage(
        "Career saved. Future recommendation runs will use the updated requirements.",
      );
      await careers.reload();
      await catalog.reload();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const set = (key: string, value: any) => setEdit({ ...edit, [key]: value });
  return (
    <>
      <Header
        title="Build a thoughtful career catalogue."
        description="Maintain the knowledge that powers every recommendation."
        action={
          <button
            className="primary"
            onClick={() => {
              setEdit({ ...blank });
              setId(null);
            }}
          >
            Add career
          </button>
        }
      />
      <State {...careers} />
      {error && <Notice error>{error}</Notice>}
      {message && <Notice>{message}</Notice>}
      {edit && (
        <form className="card form-stack" onSubmit={save}>
          <h2>{id ? "Edit career" : "New career"}</h2>
          <div className="grid two">
            {["title", "industry"].map((k) => (
              <Field key={k} label={k}>
                <input
                  required
                  value={edit[k]}
                  onChange={(e) => set(k, e.target.value)}
                />
              </Field>
            ))}
          </div>
          <Field label="Description">
            <textarea
              required
              minLength={10}
              value={edit.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </Field>
          <div className="grid two">
            <Field label="Relevant fields (comma separated)">
              <input
                value={edit.academic_fields.join(",")}
                onChange={(e) =>
                  set(
                    "academic_fields",
                    e.target.value.split(",").map((s) => s.trim()),
                  )
                }
              />
            </Field>
            <Field label="Education levels (comma separated)">
              <input
                value={edit.education_levels.join(",")}
                onChange={(e) =>
                  set(
                    "education_levels",
                    e.target.value.split(",").map((s) => s.trim()),
                  )
                }
              />
            </Field>
          </div>
          <h3>Skill requirements</h3>
          <div className="grid two">
            {catalog.data?.skills.map((s: any) => {
              const current = edit.skills.find((x: any) => x.skill_id === s.id);
              function update(change: any) {
                set(
                  "skills",
                  edit.skills.map((x: any) =>
                    x.skill_id === s.id ? { ...x, ...change } : x,
                  ),
                );
              }
              return (
                <div className="skill-edit" key={s.id}>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={!!current}
                      onChange={(e) =>
                        set(
                          "skills",
                          e.target.checked
                            ? [
                                ...edit.skills,
                                {
                                  skill_id: s.id,
                                  target_level: 3,
                                  essential: false,
                                },
                              ]
                            : edit.skills.filter(
                                (x: any) => x.skill_id !== s.id,
                              ),
                        )
                      }
                    />
                    {s.name}
                  </label>
                  {current && (
                    <div className="row">
                      <label>
                        Target{" "}
                        <input
                          aria-label={`${s.name} target`}
                          type="number"
                          min={1}
                          max={5}
                          value={current.target_level}
                          onChange={(e) =>
                            update({ target_level: Number(e.target.value) })
                          }
                        />
                      </label>
                      <label className="check">
                        <input
                          type="checkbox"
                          checked={current.essential}
                          onChange={(e) =>
                            update({ essential: e.target.checked })
                          }
                        />
                        Essential
                      </label>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <h3>Related interests</h3>
          <div className="choices">
            {catalog.data?.interests.map((i: any) => (
              <button
                type="button"
                className={edit.interests.includes(i.id) ? "selected" : ""}
                key={i.id}
                onClick={() =>
                  set(
                    "interests",
                    edit.interests.includes(i.id)
                      ? edit.interests.filter((x: string) => x !== i.id)
                      : [...edit.interests, i.id],
                  )
                }
              >
                {i.name}
              </button>
            ))}
          </div>
          <h3>Work preferences</h3>
          <div className="choices">
            {preferences.map((x) => (
              <button
                type="button"
                key={x}
                className={edit.personality.includes(x) ? "selected" : ""}
                onClick={() =>
                  set(
                    "personality",
                    edit.personality.includes(x)
                      ? edit.personality.filter((s: string) => s !== x)
                      : [...edit.personality, x],
                  )
                }
              >
                {x}
              </button>
            ))}
          </div>
          <div className="grid three">
            {["salary_min", "salary_max"].map((k) => (
              <Field key={k} label={k}>
                <input
                  type="number"
                  min={0}
                  value={edit[k] ?? ""}
                  onChange={(e) =>
                    set(
                      k,
                      e.target.value === "" ? null : Number(e.target.value),
                    )
                  }
                />
              </Field>
            ))}
            <Field label="Currency and period (e.g. PKR/mo)">
              <input
                maxLength={8}
                value={edit.salary_currency ?? ""}
                onChange={(e) => set("salary_currency", e.target.value || null)}
              />
            </Field>
            <Field label="Salary source URL">
              <input
                type="url"
                value={edit.salary_source ?? ""}
                onChange={(e) => set("salary_source", e.target.value || null)}
              />
            </Field>
            <Field label="Salary reviewed on">
              <input
                type="date"
                value={edit.salary_reviewed_at ?? ""}
                onChange={(e) =>
                  set("salary_reviewed_at", e.target.value || null)
                }
              />
            </Field>
            <Field label="Growth outlook (sourced summary)">
              <input
                value={edit.growth ?? ""}
                onChange={(e) => set("growth", e.target.value || null)}
              />
            </Field>
          </div>
          <label className="check">
            <input
              type="checkbox"
              checked={edit.active}
              onChange={(e) => set("active", e.target.checked)}
            />
            Active in catalogue
          </label>
          <div className="actions">
            <button className="primary" disabled={busy}>
              Save career
            </button>
            <button type="button" onClick={() => setEdit(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}
      <input
        aria-label="Search catalogue"
        placeholder="Search catalogue…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <div className="grid three">
        {careers.data
          ?.filter((c: any) => c.title.toLowerCase().includes(q.toLowerCase()))
          .map((c: any) => (
            <div className="card" key={c.id}>
              <span className="pill">{c.active ? "Active" : "Archived"}</span>
              <h3>{c.title}</h3>
              <p>
                {c.industry} · {c.career_skills.length} skills
              </p>
              <button onClick={() => select(c)}>Edit requirements →</button>
            </div>
          ))}
      </div>
    </>
  );
}
export function SkillsAdmin() {
  const catalog = useData("/catalog");
  const [error, setError] = useState(""),
    [edit, setEdit] = useState<any>({ name: "", category: "General" }),
    [id, setId] = useState("");
  async function save(e: FormEvent) {
    e.preventDefault();
    try {
      await api(
        id ? `/admin/skills/${id}` : "/admin/skills",
        id ? "PUT" : "POST",
        edit,
      );
      setEdit({ name: "", category: "General" });
      setId("");
      await catalog.reload();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <>
      <Header
        title="The building blocks of potential."
        description="Keep skill names and categories clear and consistent."
      />
      <State {...catalog} />
      {error && <Notice error>{error}</Notice>}
      <form className="card toolbar" onSubmit={save}>
        <Field label="Skill name">
          <input
            required
            value={edit.name}
            onChange={(e) => setEdit({ ...edit, name: e.target.value })}
          />
        </Field>
        <Field label="Category">
          <input
            required
            value={edit.category}
            onChange={(e) => setEdit({ ...edit, category: e.target.value })}
          />
        </Field>
        <button className="primary">{id ? "Update skill" : "Add skill"}</button>
      </form>
      <div className="grid three">
        {catalog.data?.skills.map((s: any) => (
          <button
            className="card report-card"
            key={s.id}
            onClick={() => {
              setId(s.id);
              setEdit({ name: s.name, category: s.category });
            }}
          >
            <h3>{s.name}</h3>
            <p>{s.category} · Edit →</p>
          </button>
        ))}
      </div>
    </>
  );
}
export function Settings() {
  const settings = useData("/admin/settings"),
    questions = useData("/admin/questions");
  const [message, setMessage] = useState(""),
    [error, setError] = useState("");
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      await api("/admin/settings", "PUT", {
        rule_weight: Number(f.get("rule")) / 100,
        cosine_weight: Number(f.get("cosine")) / 100,
        essential_penalty: Number(f.get("penalty")),
      });
      setMessage("Configuration saved. Historical results are unchanged.");
      await settings.reload();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function question(e: FormEvent<HTMLFormElement>, id: string) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      await api(`/admin/questions/${id}`, "PUT", {
        prompt: String(f.get("prompt")),
        active: f.get("active") === "on",
      });
      setMessage("Assessment wording updated for new attempts.");
      await questions.reload();
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <>
      <Header
        title="Transparent rules. Thoughtful guidance."
        description="Adjust the hybrid score and maintain assessment wording."
      />
      <State {...settings} />
      {error && <Notice error>{error}</Notice>}
      {message && <Notice>{message}</Notice>}
      {settings.data && (
        <form key={settings.data.version} className="card" onSubmit={save}>
          <h2>Recommendation configuration</h2>
          <p>Version {settings.data.version} · Weights must total 100%.</p>
          <div className="grid three">
            <Field label="Rule-based weight (%)">
              <input
                name="rule"
                type="number"
                min={0}
                max={100}
                defaultValue={settings.data.rule_weight * 100}
                required
              />
            </Field>
            <Field label="Cosine similarity weight (%)">
              <input
                name="cosine"
                type="number"
                min={0}
                max={100}
                defaultValue={settings.data.cosine_weight * 100}
                required
              />
            </Field>
            <Field label="Penalty per absent essential skill">
              <input
                name="penalty"
                type="number"
                min={0}
                max={20}
                defaultValue={settings.data.essential_penalty}
                required
              />
            </Field>
          </div>
          <button className="primary">Save configuration</button>
        </form>
      )}
      <h2 className="section-title">Assessment questions</h2>
      <State {...questions} />
      {questions.data?.map((q: any) => (
        <form
          className="card"
          key={q.id}
          onSubmit={(e) => void question(e, q.id)}
        >
          <Field label={q.category}>
            <textarea
              name="prompt"
              required
              minLength={10}
              defaultValue={q.prompt}
            />
          </Field>
          <label className="check">
            <input name="active" type="checkbox" defaultChecked={q.active} />
            Custom wording active
          </label>
          <button>Save question</button>
        </form>
      ))}
    </>
  );
}
export function Audit() {
  const log = useData("/admin/audit");
  return (
    <>
      <Header
        title="A record you can trust."
        description="Latest 200 append-only administrative audit entries."
      />
      <State {...log} />
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Action</th>
              <th>Entity</th>
              <th>Actor ID</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {log.data?.map((x: any) => (
              <tr key={x.id}>
                <td>{x.action}</td>
                <td>{x.entity}</td>
                <td className="small">{x.actor_id}</td>
                <td>{date(x.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {log.data?.length === 0 && (
        <Empty title="No administrative activity yet" />
      )}
    </>
  );
}
