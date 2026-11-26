import { useState, lazy, Suspense } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  NavLink,
  Link,
} from "react-router-dom";
import {
  Compass,
  LayoutDashboard,
  UserRound,
  ClipboardList,
  Target,
  Map,
  BookOpen,
  Users,
  MessageCircle,
  TrendingUp,
  Settings as SettingsIcon,
  LogOut,
  Menu,
  ShieldCheck,
  FileText,
} from "lucide-react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Home, Auth } from "./pages/Auth";
import {
  Dashboard,
  Profile,
  Assessment,
  Recommendations,
  Roadmaps,
  Counselling,
} from "./pages/Student";
import { Careers } from "./pages/Careers";
import { Reports } from "./pages/Reports";
const Advisor = lazy(() =>
  import("./pages/Advisor").then((m) => ({ default: m.Advisor })),
);
const Trends = lazy(() =>
  import("./pages/Advisor").then((m) => ({ default: m.Trends })),
);
import { Counsellor } from "./pages/Counsellor";
import {
  AdminDashboard,
  Users as UsersPage,
  CareerAdmin,
  SkillsAdmin,
  Settings,
  Audit,
} from "./pages/Admin";
import { Notice } from "./components/ui";
const studentLinks = [
  ["", "Overview", LayoutDashboard],
  ["profile", "My profile", UserRound],
  ["assessment", "Career assessment", ClipboardList],
  ["recommendations", "My matches", Target],
  ["careers", "Explore careers", Compass],
  ["roadmaps", "Learning roadmaps", Map],
  ["reports", "Reports & history", FileText],
  ["counselling", "My counsellors", Users],
  ["advisor", "Career advisor", MessageCircle],
  ["trends", "Platform trends", TrendingUp],
] as const;
const adminLinks = [
  ["", "Overview", LayoutDashboard],
  ["users", "People & access", Users],
  ["careers", "Career catalogue", Compass],
  ["skills", "Skills library", BookOpen],
  ["settings", "Engine & assessment", SettingsIcon],
  ["trends", "Platform trends", TrendingUp],
  ["audit", "Audit log", ShieldCheck],
] as const;
function Guard({ role }: { role?: string }) {
  const { user, loading, error } = useAuth();
  if (loading) return <div className="empty">Opening your workspace…</div>;
  if (!user)
    return error ? (
      <div className="public-page">
        <Notice error>{error}</Notice>
        <Link to="/auth/login">Sign in again</Link>
      </div>
    ) : (
      <Navigate to="/auth/login" replace />
    );
  if (role && role !== user.role) return <Navigate to="/app" replace />;
  return <Outlet />;
}
function Redirect() {
  const { user } = useAuth();
  return (
    <Navigate
      to={
        user?.role === "admin"
          ? "/admin"
          : user?.role === "counsellor"
            ? "/counsellor"
            : "/app/overview"
      }
      replace
    />
  );
}
function Shell() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const links =
    user.role === "admin"
      ? adminLinks
      : user.role === "counsellor"
        ? ([
            ["", "Invited students", Users],
            ["trends", "Platform trends", TrendingUp],
          ] as const)
        : studentLinks;
  const base =
    user.role === "admin"
      ? "/admin"
      : user.role === "counsellor"
        ? "/counsellor"
        : "/app";
  return (
    <div className="workspace">
      <aside className={open ? "sidebar open" : "sidebar"}>
        <Link className="brand" to="/">
          <Compass />
          Career Compass<span className="brand-dot">.</span>
        </Link>
        <div className="workspace-label">
          {user.role.toUpperCase()} WORKSPACE
        </div>
        <nav>
          {links.map(([path, label, Icon]) => (
            <NavLink
              key={label}
              onClick={() => setOpen(false)}
              to={
                base +
                (path ? "/" + path : user.role === "student" ? "/overview" : "")
              }
              end
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="avatar">
            {user.full_name?.[0]?.toUpperCase() || "C"}
          </div>
          <div>
            <strong>{user.full_name || "My account"}</strong>
            <small>{user.role}</small>
          </div>
          <button aria-label="Sign out" onClick={() => void logout()}>
            <LogOut size={18} />
          </button>
        </div>
      </aside>
      {open && (
        <button
          className="scrim"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <div className="workspace-main">
        <div className="topbar">
          <button
            className="mobile-menu"
            aria-label="Open navigation"
            onClick={() => setOpen(true)}
          >
            <Menu />
          </button>
          <span>Your future. Your direction.</span>
          <div>
            <span className="status-dot" /> Personal guidance workspace
          </div>
        </div>
        <main>
          <Outlet />
        </main>
        <footer>
          Career Compass <span>Small steps. Meaningful progress.</span>
        </footer>
      </div>
    </div>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<div className="empty">Loading…</div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auth/:mode" element={<Auth />} />
            <Route
              path="/careers"
              element={
                <div className="public-page">
                  <Link className="brand" to="/">
                    <Compass /> Career Compass
                  </Link>
                  <Careers />
                </div>
              }
            />
            <Route element={<Guard />}>
              <Route path="/app" element={<Redirect />} />
            </Route>
            <Route element={<Guard role="student" />}>
              <Route path="/app" element={<Shell />}>
                <Route path="overview" element={<Dashboard />} />
                <Route path="profile" element={<Profile />} />
                <Route path="assessment" element={<Assessment />} />
                <Route path="recommendations" element={<Recommendations />} />
                <Route path="careers" element={<Careers />} />
                <Route path="roadmaps" element={<Roadmaps />} />
                <Route path="reports" element={<Reports />} />
                <Route path="counselling" element={<Counselling />} />
                <Route path="advisor" element={<Advisor />} />
                <Route path="trends" element={<Trends />} />
              </Route>
            </Route>
            <Route element={<Guard role="admin" />}>
              <Route path="/admin" element={<Shell />}>
                <Route index element={<AdminDashboard />} />
                <Route path="users" element={<UsersPage />} />
                <Route path="careers" element={<CareerAdmin />} />
                <Route path="skills" element={<SkillsAdmin />} />
                <Route path="settings" element={<Settings />} />
                <Route path="audit" element={<Audit />} />
                <Route path="trends" element={<Trends />} />
              </Route>
            </Route>
            <Route element={<Guard role="counsellor" />}>
              <Route path="/counsellor" element={<Shell />}>
                <Route index element={<Counsellor />} />
                <Route path="trends" element={<Trends />} />
              </Route>
            </Route>
            <Route
              path="*"
              element={
                <div className="empty">
                  <h1>Let’s find your way back.</h1>
                  <Link to="/">Return home</Link>
                </div>
              }
            />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}
