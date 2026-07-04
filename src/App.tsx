import { HashRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { useEffect } from "react";
import Layout from "./components/Layout";
import { useStore, completionPct, subjectCompletion, totalStudyMinutes, mockAccuracy } from "./lib/store";
import { computeStreak } from "./lib/utils";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Subjects from "./pages/Subjects";
import SubjectDetail from "./pages/SubjectDetail";
import Planner from "./pages/Planner";
import Session from "./pages/Session";
import Tasks from "./pages/Tasks";
import Habits from "./pages/Habits";
import Mocks from "./pages/Mocks";
import PYQs from "./pages/PYQs";
import Errors from "./pages/Errors";
import Revision from "./pages/Revision";
import CurrentAffairs from "./pages/CurrentAffairs";
import Vocabulary from "./pages/Vocabulary";
import Formulas from "./pages/Formulas";
import Analytics from "./pages/Analytics";
import Goals from "./pages/Goals";
import Journal from "./pages/Journal";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";

/* Watches derived progress and unlocks achievements as milestones are hit. */
function AchievementWatcher() {
  const store = useStore();
  useEffect(() => {
    const {
      profile,
      studyLogs,
      freezeDays,
      topicState,
      mocks,
      unlockAchievement,
      unlockedAchievements,
    } = store;
    const streak = computeStreak(profile, studyLogs, freezeDays);
    const hours = totalStudyMinutes(studyLogs) / 60;
    const want: string[] = [];

    [
      [7, "streak7"],
      [15, "streak15"],
      [30, "streak30"],
      [50, "streak50"],
      [100, "streak100"],
      [180, "streak180"],
      [365, "streak365"],
    ].forEach(([n, id]) => streak.longest >= (n as number) && want.push(id as string));

    [
      [100, "h100"],
      [250, "h250"],
      [500, "h500"],
      [1000, "h1000"],
    ].forEach(([n, id]) => hours >= (n as number) && want.push(id as string));

    (["quant", "english", "reasoning", "ga", "computer"] as const).forEach((s) => {
      if (subjectCompletion(topicState, s).pct === 100) want.push(`sub-${s}`);
    });

    for (const m of mocks) {
      const pct = Math.round((m.sections.reduce((a, x) => a + x.score, 0) / m.sections.reduce((a, x) => a + x.max, 0)) * 100);
      if (pct >= 95) want.push("perfect-mock");
      if (mockAccuracy(m) >= 90) want.push("top-accuracy");
    }

    want.forEach((id) => {
      if (!unlockedAchievements[id]) unlockAchievement(id);
    });
  }, [store]);
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/session" element={<Session />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/planner" element={<Planner />} />
          <Route path="/subjects" element={<Subjects />} />
          <Route path="/subjects/:id" element={<SubjectDetail />} />
          <Route path="/revision" element={<Revision />} />
          <Route path="/mocks" element={<Mocks />} />
          <Route path="/pyq" element={<PYQs />} />
          <Route path="/errors" element={<Errors />} />
          <Route path="/vocab" element={<Vocabulary />} />
          <Route path="/current-affairs" element={<CurrentAffairs />} />
          <Route path="/habits" element={<Habits />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/formulas" element={<Formulas />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Dashboard />} />
        </Route>
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  const onboarded = useStore((s) => s.onboarded);
  const theme = useStore((s) => s.theme);
  const accent = useStore((s) => s.accent);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.setAttribute("data-accent", accent);
  }, [theme, accent]);

  if (!onboarded) return <Onboarding />;

  return (
    <HashRouter>
      <AchievementWatcher />
      <AnimatedRoutes />
    </HashRouter>
  );
}

export { completionPct };
