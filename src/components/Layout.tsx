import { NavLink, Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useStore } from "../lib/store";
import { computeStreak } from "../lib/utils";

const NAV: { to: string; label: string; icon: string; group: string }[] = [
  { to: "/", label: "Dashboard", icon: "🏠", group: "Core" },
  { to: "/session", label: "Study Session", icon: "⏱️", group: "Core" },
  { to: "/tasks", label: "Daily Tasks", icon: "✅", group: "Core" },
  { to: "/planner", label: "Planner", icon: "🗓️", group: "Core" },
  { to: "/subjects", label: "Subjects", icon: "📚", group: "Learn" },
  { to: "/revision", label: "Revision", icon: "🔁", group: "Learn" },
  { to: "/mocks", label: "Mock Tests", icon: "🎯", group: "Practice" },
  { to: "/pyq", label: "PYQs", icon: "📜", group: "Practice" },
  { to: "/errors", label: "Error Notebook", icon: "❌", group: "Practice" },
  { to: "/vocab", label: "Vocabulary", icon: "🔤", group: "Daily" },
  { to: "/current-affairs", label: "Current Affairs", icon: "🌏", group: "Daily" },
  { to: "/habits", label: "Habits", icon: "🌱", group: "Daily" },
  { to: "/journal", label: "Journal", icon: "📓", group: "Daily" },
  { to: "/formulas", label: "Formula Book", icon: "🧮", group: "Reference" },
  { to: "/analytics", label: "Analytics", icon: "📈", group: "Progress" },
  { to: "/goals", label: "Goals & Awards", icon: "🏆", group: "Progress" },
  { to: "/profile", label: "Profile", icon: "👤", group: "You" },
  { to: "/settings", label: "Settings", icon: "⚙️", group: "You" },
];

const MOBILE_NAV = ["/", "/session", "/tasks", "/subjects", "/analytics"];

export default function Layout() {
  const theme = useStore((s) => s.theme);
  const accent = useStore((s) => s.accent);
  const setTheme = useStore((s) => s.setTheme);
  const profile = useStore((s) => s.profile);
  const logs = useStore((s) => s.studyLogs);
  const freezeDays = useStore((s) => s.freezeDays);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.setAttribute("data-accent", accent);
  }, [theme, accent]);

  useEffect(() => setMenuOpen(false), [location.pathname]);

  const streak = computeStreak(profile, logs, freezeDays);
  const groups = [...new Set(NAV.map((n) => n.group))];

  const sidebar = (
    <nav className="flex h-full flex-col gap-1 overflow-y-auto p-4">
      <div className="mb-4 flex items-center gap-2.5 px-2">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="h-9 w-9 rounded-xl" />
        <div>
          <div className="display text-base leading-tight">SSC CGL MASTER</div>
          <div className="t-muted text-[11px]">{profile.examName || "Your 365-day journey"}</div>
        </div>
      </div>
      {groups.map((g) => (
        <div key={g} className="mb-1.5">
          <div className="eyebrow px-2.5 py-1.5">{g}</div>
          {NAV.filter((n) => n.group === g).map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-medium transition-colors ${
                  isActive ? "font-semibold" : "hover:bg-[var(--accent-soft)]"
                }`
              }
              style={({ isActive }) => (isActive ? { background: "var(--accent-soft)", color: "var(--text)" } : { color: "var(--muted)" })}
            >
              <span className="text-base">{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="glass sticky top-0 hidden h-screen w-60 shrink-0 rounded-none border-y-0 border-l-0 lg:block">
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMenuOpen(false)}
          >
            <motion.aside
              className="glass h-full w-72 rounded-none"
              style={{ background: "var(--panel-solid)" }}
              initial={{ x: -288 }}
              animate={{ x: 0 }}
              exit={{ x: -288 }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
              {sidebar}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3 backdrop-blur-xl sm:px-6" style={{ background: "color-mix(in srgb, var(--bg) 78%, transparent)", borderBottom: "1px solid var(--border)" }}>
          <div className="flex items-center gap-3">
            <button className="btn btn-ghost px-2.5 py-1.5 lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu">
              ☰
            </button>
            <div className="t-muted hidden text-sm sm:block">
              {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="badge" title="Current streak">
              <span className={streak.current > 0 ? "fire" : ""}>🔥</span> {streak.current} day{streak.current === 1 ? "" : "s"}
            </div>
            <button
              className="btn btn-ghost px-2.5 py-1.5"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle dark mode"
              title="Toggle dark / light mode"
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
          </div>
        </header>

        <main className="pb-safe mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 lg:pb-8">
          <Outlet />
        </main>

        {/* Mobile bottom nav */}
        <nav className="glass fixed inset-x-3 bottom-3 z-30 flex justify-around rounded-2xl px-2 py-2 lg:hidden" style={{ background: "var(--panel-solid)" }}>
          {NAV.filter((n) => MOBILE_NAV.includes(n.to)).map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/"}
              className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] font-semibold"
              style={({ isActive }) => ({
                background: isActive ? "var(--accent-soft)" : "transparent",
                color: isActive ? "var(--text)" : "var(--muted)",
              })}
            >
              <span className="text-lg leading-none">{n.icon}</span>
              {n.label.split(" ")[0]}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
