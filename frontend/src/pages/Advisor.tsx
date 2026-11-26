import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { api } from "../services/api";
import { Header, State, useData, Notice, Empty, Field } from "../components/ui";
export function Advisor() {
  const catalog = useData("/catalog");
  const [career, setCareer] = useState(""),
    [messages, setMessages] = useState<any[]>([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function ask(topic: string, label: string) {
    setBusy(true);
    setError("");
    try {
      const response = await api("/advisor", "POST", {
        career_id: career || catalog.data?.careers[0]?.id,
        topic,
      });
      setMessages([...messages, { question: label, ...response }]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Header
        title="A little more clarity."
        description="Explore guided questions using your saved profile and the career knowledge base."
      />
      <Notice>
        This is a knowledge-base advisor with supported questions, not a
        generative chatbot. For broader advice, invite a counsellor.
      </Notice>
      <State {...catalog} />
      {error && <Notice error>{error}</Notice>}
      <div className="card">
        <Field label="Let’s talk about">
          <select
            value={career || catalog.data?.careers[0]?.id || ""}
            onChange={(e) => {
              setCareer(e.target.value);
              setMessages([]);
            }}
          >
            {catalog.data?.careers.map((c: any) => (
              <option value={c.id} key={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </Field>
        <div className="choices">
          {[
            ["why", "Why does this career fit?"],
            ["skills", "What skills are required?"],
            ["gaps", "What should I learn?"],
            ["roadmap", "How do I get started?"],
            ["description", "What is this career?"],
          ].map(([topic, label]) => (
            <button
              disabled={busy || !catalog.data?.careers.length}
              onClick={() => void ask(topic, label)}
              key={topic}
            >
              {label}
            </button>
          ))}
        </div>
        {messages.map((m, i) => (
          <section className="chat" key={i}>
            <h3>{m.question}</h3>
            <p>{m.answer}</p>
            <small>{m.basis}</small>
          </section>
        ))}
      </div>
    </>
  );
}
export function Trends() {
  const trends = useData("/trends");
  return (
    <>
      <Header
        title="What’s taking shape."
        description="Careers appearing in the top three matches on this platform."
      />
      <Notice>
        Platform activity only. These figures do not measure job vacancies,
        labour-market demand or real-time salary trends. Counts include only the
        top three careers from each saved assessment.
      </Notice>
      <State {...trends} />
      {trends.data?.length ? (
        <div className="card">
          <h2>Top-three career appearances</h2>
          <div style={{ width: "100%", height: 420 }}>
            <ResponsiveContainer>
              <BarChart
                data={trends.data}
                layout="vertical"
                margin={{ left: 10, right: 30 }}
              >
                <XAxis type="number" allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={150}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip />
                <Bar dataKey="count" fill="#246a58" radius={[0, 5, 5, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        !trends.loading &&
        !trends.error && (
          <Empty title="Trends will grow with your community">
            <p>Data appears after students submit assessments.</p>
          </Empty>
        )
      )}
    </>
  );
}
