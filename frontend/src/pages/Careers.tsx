import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, ArrowUpRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { Header, State, useData, Empty, Field, Notice } from "../components/ui";
export function Careers() {
  const catalog = useData("/catalog"),
    { user } = useAuth(),
    navigate = useNavigate();
  const [q, setQ] = useState(""),
    [industry, setIndustry] = useState(""),
    [skill, setSkill] = useState(""),
    [growth, setGrowth] = useState(""),
    [salary, setSalary] = useState(false),
    [currency, setCurrency] = useState(""),
    [minimum, setMinimum] = useState(""),
    [selected, setSelected] = useState<any>(null),
    [error, setError] = useState("");
  const careers =
    catalog.data?.careers.filter(
      (c: any) =>
        c.title.toLowerCase().includes(q.toLowerCase()) &&
        (!industry || c.industry === industry) &&
        (!skill || c.career_skills.some((s: any) => s.skill_id === skill)) &&
        (!growth || c.growth === growth) &&
        (!salary || c.salary_min !== null) &&
        (!currency || c.salary_currency === currency) &&
        (!minimum ||
          (currency &&
            c.salary_max !== null &&
            c.salary_max >= Number(minimum))),
    ) || [];
  async function roadmap() {
    try {
      await api("/roadmaps", "POST", { career_id: selected.id });
      navigate("/app/roadmaps");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <>
      <Header
        eyebrow="EXPLORE THE POSSIBILITIES"
        title="There’s more than one way forward."
        description="Discover careers, understand the requirements and find something that sparks your interest."
      />
      <State {...catalog} />
      {error && <Notice error>{error}</Notice>}
      <div className="filters">
        <Field label="Search careers">
          <div className="search">
            <Search size={17} />
            <input
              placeholder="Try developer, designer…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </Field>
        <Field label="Industry">
          <select
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
          >
            <option value="">All industries</option>
            {[
              ...new Set<string>(
                catalog.data?.careers.map((c: any) => c.industry) || [],
              ),
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </Field>
        <Field label="Required skill">
          <select value={skill} onChange={(e) => setSkill(e.target.value)}>
            <option value="">All skills</option>
            {catalog.data?.skills.map((s: any) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Growth outlook">
          <select value={growth} onChange={(e) => setGrowth(e.target.value)}>
            <option value="">Any outlook</option>
            {[
              ...new Set<string>(
                catalog.data?.careers
                  .map((c: any) => c.growth)
                  .filter(Boolean) || [],
              ),
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </Field>
      </div>
      <div className="grid two">
        <Field label="Salary currency / period">
          <select
            value={currency}
            onChange={(e) => {
              setCurrency(e.target.value);
              setMinimum("");
            }}
          >
            <option value="">Any currency</option>
            {[
              ...new Set<string>(
                catalog.data?.careers
                  .map((c: any) => c.salary_currency)
                  .filter(Boolean) || [],
              ),
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </Field>
        <Field label="Minimum desired salary">
          <input
            type="number"
            min={0}
            disabled={!currency}
            placeholder={
              currency
                ? "Match ranges reaching this amount"
                : "Select a currency first"
            }
            value={minimum}
            onChange={(e) => setMinimum(e.target.value)}
          />
        </Field>
      </div>
      <label className="check">
        <input
          type="checkbox"
          checked={salary}
          onChange={(e) => setSalary(e.target.checked)}
        />{" "}
        Only careers with sourced salary data
      </label>
      <div className="section-title">
        <p>{careers.length} careers to explore</p>
        {selected && (
          <button onClick={() => setSelected(null)}>Close details</button>
        )}
      </div>
      {selected && (
        <section className="card detail">
          <span className="pill">{selected.industry}</span>
          <h2>{selected.title}</h2>
          <p>{selected.description}</p>
          <h3>What you’ll need</h3>
          <div className="tags">
            {selected.career_skills.map((s: any) => (
              <span key={s.skill_id}>
                {s.skills.name} · {s.target_level}/5
                {s.essential ? " · Essential" : ""}
              </span>
            ))}
          </div>
          <p>
            Education: {selected.education_levels.join(", ") || "Open"} ·
            Fields: {selected.academic_fields.join(", ") || "Any"}
          </p>
          <p>Growth outlook: {selected.growth || "Not yet reviewed"}</p>
          {selected.salary_min !== null ? (
            <p>
              Salary: {selected.salary_currency} {selected.salary_min}–
              {selected.salary_max} ·{" "}
              <a href={selected.salary_source} target="_blank" rel="noreferrer">
                Source ↗
              </a>{" "}
              · Reviewed {selected.salary_reviewed_at}
            </p>
          ) : (
            <p className="hint">
              Verified salary data is not available for this career.
            </p>
          )}
          {user?.role === "student" ? (
            <button className="primary" onClick={() => void roadmap()}>
              Create my learning roadmap
            </button>
          ) : (
            !user && (
              <Link className="primary" to="/auth/signup">
                Sign up for personalised guidance
              </Link>
            )
          )}
        </section>
      )}
      <div className="grid three">
        {careers.map((c: any) => (
          <article className="card career-card" key={c.id}>
            <div className="career-symbol">
              {c.title
                .split(" ")
                .map((x: string) => x[0])
                .slice(0, 2)
                .join("")}
            </div>
            <span className="eyebrow">{c.industry}</span>
            <h3>{c.title}</h3>
            <p>{c.description}</p>
            <div className="tags">
              {c.career_skills.slice(0, 3).map((s: any) => (
                <span key={s.skill_id}>{s.skills.name}</span>
              ))}
            </div>
            <button
              className="text-button"
              onClick={() => {
                setSelected(c);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              Explore career <ArrowUpRight size={17} />
            </button>
          </article>
        ))}
      </div>
      {!catalog.loading && !catalog.error && !careers.length && (
        <Empty title="No careers match these filters">
          <p>Try a different keyword or clear a filter.</p>
        </Empty>
      )}
    </>
  );
}
