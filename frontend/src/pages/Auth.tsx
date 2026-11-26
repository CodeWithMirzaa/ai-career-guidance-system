import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Compass, ArrowUpRight, Check } from "lucide-react";
import { supabase } from "../services/supabase";
import { useAuth } from "../context/AuthContext";
import { Field, Notice } from "../components/ui";
export function Auth() {
  const { mode = "login" } = useParams(),
    navigate = useNavigate(),
    { refresh } = useAuth();
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const f = new FormData(e.currentTarget);
    try {
      if (!supabase)
        throw new Error(
          "Supabase is not configured. Follow README.md to connect your new project.",
        );
      let result;
      if (mode === "signup")
        result = await supabase.auth.signUp({
          email: String(f.get("email")),
          password: String(f.get("password")),
          options: {
            data: { full_name: f.get("name") },
            emailRedirectTo: location.origin + "/auth/login",
          },
        });
      else if (mode === "forgot")
        result = await supabase.auth.resetPasswordForEmail(
          String(f.get("email")),
          { redirectTo: location.origin + "/auth/reset" },
        );
      else if (mode === "reset")
        result = await supabase.auth.updateUser({
          password: String(f.get("password")),
        });
      else
        result = await supabase.auth.signInWithPassword({
          email: String(f.get("email")),
          password: String(f.get("password")),
        });
      if (result.error) throw result.error;
      if (mode === "login") {
        await refresh();
        navigate("/app");
      } else
        setMessage(
          mode === "signup"
            ? "Check your inbox to verify your email before signing in."
            : mode === "forgot"
              ? "If the account exists, a reset email is on its way."
              : "Password updated. You can now sign in.",
        );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <section className="auth-brand">
        <Link className="brand" to="/">
          <Compass /> Career Compass
        </Link>
        <span className="eyebrow">A LITTLE CLARITY. A LOT OF POSSIBILITY.</span>
        <h1>
          Your future,
          <br />
          with direction.
        </h1>
        <p>
          Discover the work that fits who you are—and a practical path to get
          there.
        </p>
        <div className="orbit">
          <Compass size={130} strokeWidth={0.6} />
          <span>Skills</span>
          <span>Interests</span>
          <span>Possibilities</span>
        </div>
        <small>Explainable guidance. Built around you.</small>
      </section>
      <section className="auth-form">
        <Link to="/" className="back">
          ← Back to home
        </Link>
        <h2>
          {
            (
              {
                login: "Welcome back.",
                signup: "Start your next chapter.",
                forgot: "Find your way back.",
                reset: "Choose a new password.",
              } as any
            )[mode]
          }
        </h2>
        <p>
          {mode === "signup"
            ? "Create your free student account."
            : "A clearer career path starts here."}
        </p>
        {!supabase && (
          <Notice>
            Setup required: connect your new Supabase project using the included
            environment templates.
          </Notice>
        )}
        {message && <Notice>{message}</Notice>}
        {error && <Notice error>{error}</Notice>}
        <form onSubmit={submit}>
          {mode === "signup" && (
            <Field label="Full name">
              <input name="name" required minLength={2} autoComplete="name" />
            </Field>
          )}
          {mode !== "reset" && (
            <Field label="Email address">
              <input name="email" type="email" required autoComplete="email" />
            </Field>
          )}
          {mode !== "forgot" && (
            <Field label="Password">
              <input
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
              />
            </Field>
          )}
          {mode === "signup" && (
            <label className="check">
              <input type="checkbox" required /> I understand that guidance is
              advisory and my profile is shared with a counsellor only when I
              grant access.
            </label>
          )}
          <button className="primary" disabled={busy}>
            {busy
              ? "Please wait…"
              : mode === "login"
                ? "Sign in"
                : mode === "signup"
                  ? "Create account"
                  : mode === "forgot"
                    ? "Send reset link"
                    : "Update password"}{" "}
            <ArrowUpRight size={17} />
          </button>
        </form>
        <div className="auth-links">
          <Link to={mode === "signup" ? "/auth/login" : "/auth/signup"}>
            {mode === "signup"
              ? "Already have an account? Sign in"
              : "New here? Create an account"}
          </Link>
          <Link to="/auth/forgot">Forgot password?</Link>
        </div>
      </section>
    </div>
  );
}
export function Home() {
  return (
    <div className="landing">
      <nav>
        <Link to="/" className="brand">
          <Compass /> Career Compass
        </Link>
        <div>
          <Link to="/careers">Explore careers</Link>
          <Link to="/auth/login">Sign in</Link>
          <Link className="primary" to="/auth/signup">
            Get started <ArrowUpRight size={16} />
          </Link>
        </div>
      </nav>
      <section className="hero">
        <div>
          <span className="pill">YOUR POTENTIAL, WITH A PLAN</span>
          <h1>
            Find your direction.
            <br />
            <em>Build your future.</em>
          </h1>
          <p>
            Turn your skills, interests and ambitions into a career path you can
            understand—and act on.
          </p>
          <div className="actions">
            <Link className="primary" to="/auth/signup">
              Discover my path <ArrowUpRight size={19} />
            </Link>
            <Link className="secondary" to="/careers">
              Explore careers
            </Link>
          </div>
          <p className="muted small">
            No guesswork. Transparent matching. Your pace.
          </p>
        </div>
        <div className="hero-art">
          <div className="compass-lines">
            <Compass size={240} strokeWidth={0.6} />
          </div>
          <div className="floating top">
            <span className="icon-box">01</span>
            <div>
              <strong>Understand your strengths</strong>
              <small>Skills · Interests · Work style</small>
            </div>
          </div>
          <div className="floating bottom">
            <span className="icon-box">
              <Check />
            </span>
            <div>
              <strong>A path made for you</strong>
              <small>Clear steps, real possibilities</small>
            </div>
          </div>
        </div>
      </section>
      <section className="how">
        <span className="eyebrow">FROM POSSIBILITY TO PROGRESS</span>
        <h2>Your next step, made clearer.</h2>
        <div className="grid three">
          {[
            [
              "01",
              "Get to know yourself",
              "Reflect on your education, skills, interests and work preferences.",
            ],
            [
              "02",
              "Explore your matches",
              "See how each career aligns with your profile and why it is suggested.",
            ],
            [
              "03",
              "Make a plan",
              "Close skill gaps with curated learning resources and track each milestone.",
            ],
          ].map(([n, t, d]) => (
            <article className="card" key={n}>
              <span className="step-number">{n}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
      </section>
      <footer>
        Career Compass <span>University FYP · Explainable career guidance</span>
      </footer>
    </div>
  );
}
