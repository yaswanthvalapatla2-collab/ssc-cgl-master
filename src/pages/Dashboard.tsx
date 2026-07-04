import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Heatmap from "../components/Heatmap";
import { Card, Ring, SectionTitle, Stat, pageAnim } from "../components/ui";
import {
  completionPct,
  mockAccuracy,
  subjectCompletion,
  totalStudyMinutes,
  useStore,
} from "../lib/store";
import { SYLLABUS, allTopicsFlat } from "../lib/data";
import {
  computeStreak,
  consistencyScore,
  daysBetween,
  examReadiness,
  fmtHours,
  isDue,
  predictRank,
  quoteOfTheDay,
  todayISO,
} from "../lib/utils";

function useCountdown(target: string) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const end = new Date(target + "T00:00:00").getTime();
  const diff = Math.max(0, end - now);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return { days, hours, mins, secs };
}

export default function Dashboard() {
  const store = useStore();
  const { profile, studyLogs, freezeDays, topicState, mocks, tasks, errors, vocab } = store;
  const cd = useCountdown(profile.examDate);
  const today = todayISO();
  const quote = quoteOfTheDay();

  const streak = computeStreak(profile, studyLogs, freezeDays);
  const compPct = completionPct(topicState);
  const totalMin = totalStudyMinutes(studyLogs);
  const todayMin = studyLogs[today]?.minutes ?? 0;
  const consistency = consistencyScore(profile, studyLogs);

  const doneTopics = allTopicsFlat().filter((t) => topicState[t.id]?.done).length;
  const totalTopics = allTopicsFlat().length;

  const weeklyPct = useMemo(() => {
    let min = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      min += studyLogs[key]?.minutes ?? 0;
    }
    return Math.min(100, Math.round((min / (profile.dailyTargetHours * 60 * 6)) * 100));
  }, [studyLogs, profile.dailyTargetHours]);

  const monthlyPct = useMemo(() => {
    let min = 0;
    for (let i = 0; i < 30; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      min += studyLogs[key]?.minutes ?? 0;
    }
    const workingDays = 26;
    return Math.min(100, Math.round((min / (profile.dailyTargetHours * 60 * workingDays)) * 100));
  }, [studyLogs, profile.dailyTargetHours]);

  const avgMockAcc = mocks.length ? Math.round(mocks.reduce((a, m) => a + mockAccuracy(m), 0) / mocks.length) : 0;
  const revisionHealth = useMemo(() => {
    const dueErrors = errors.filter((e) => e.nextRevision <= today).length;
    const dueWords = vocab.filter((v) => v.learned && isDue(v.nextRevision)).length;
    const totalTracked = errors.length + vocab.filter((v) => v.learned).length;
    const due = dueErrors + dueWords;
    return totalTracked === 0 ? 100 : Math.round(((totalTracked - due) / totalTracked) * 100);
  }, [errors, vocab, today]);

  const readiness = examReadiness(compPct, avgMockAcc, consistency, revisionHealth);
  const rank = predictRank(avgMockAcc);

  const todayTasks = tasks[today] ?? [];
  const tasksDone = todayTasks.filter((t) => t.done).length;

  const mockCount = mocks.length;
  const chaptersDone = doneTopics;

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <SectionTitle
        eyebrow={`${profile.examName} · Day ${Math.max(1, daysBetween(profile.startDate, today) + 1)}`}
        title={`${greeting()}, ${profile.name || "aspirant"} 👋`}
      />

      {/* Countdown hero */}
      <Card className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full" style={{ background: "radial-gradient(circle, var(--accent-soft), transparent 70%)" }} />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="eyebrow mb-1">Time until exam</div>
            <div className="flex items-end gap-3">
              {[
                { v: cd.days, l: "days" },
                { v: cd.hours, l: "hrs" },
                { v: cd.mins, l: "min" },
                { v: cd.secs, l: "sec" },
              ].map((u) => (
                <div key={u.l} className="text-center">
                  <div className="display font-mono text-3xl tabular-nums sm:text-4xl" style={{ fontFamily: "'JetBrains Mono Variable', monospace" }}>
                    {String(u.v).padStart(2, "0")}
                  </div>
                  <div className="t-muted text-[10px] uppercase tracking-wider">{u.l}</div>
                </div>
              ))}
            </div>
            <div className="t-muted mt-3 max-w-md text-sm italic">"{quote.text}" <span className="not-italic">— {quote.by}</span></div>
          </div>
          <div className="flex items-center gap-4">
            <Ring pct={readiness} size={128} label={`${readiness}%`} sub="exam ready" color="var(--accent)" />
          </div>
        </div>
      </Card>

      {/* Streak / recovery banner */}
      {streak.missedYesterday && !streak.frozenToday ? (
        <Card className="border-l-4" >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="display text-lg">⚡ Recovery Challenge</div>
              <div className="t-muted text-sm">You missed yesterday. Study <strong>{fmtHours(streak.recoveryTargetMin)}</strong> today to restore your streak — or use a freeze day.</div>
            </div>
            <FreezeButton />
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat icon="🔥" label="Current streak" value={`${streak.current}d`} sub={`Longest ${streak.longest}d`} accent />
          <Stat icon="📅" label="Weekly streak" value={`${streak.weekly}w`} sub={`Monthly ${streak.monthly}m`} />
          <Stat icon="🧊" label="Freeze days" value={`${3 - freezeDays.length} left`} sub="Max 3 per journey" />
          <Stat icon="🎯" label="Today's goal" value={`${fmtHours(todayMin)}`} sub={`of ${profile.dailyTargetHours}h target`} />
        </div>
      )}

      {/* Progress rings */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="flex flex-col items-center">
          <Ring pct={compPct} size={132} color="var(--accent)" sub="syllabus" />
          <div className="t-muted mt-2 text-sm">{doneTopics}/{totalTopics} topics complete</div>
        </Card>
        <Card className="flex flex-col items-center">
          <Ring pct={weeklyPct} size={132} color="#4ADE80" sub="this week" />
          <div className="t-muted mt-2 text-sm">Weekly study load</div>
        </Card>
        <Card className="flex flex-col items-center">
          <Ring pct={monthlyPct} size={132} color="#8B8CF6" sub="this month" />
          <div className="t-muted mt-2 text-sm">Monthly study load</div>
        </Card>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat icon="⏱️" label="Total hours" value={fmtHours(totalMin)} sub="since day one" />
        <Stat icon="📚" label="Chapters done" value={chaptersDone} sub={`of ${totalTopics}`} />
        <Stat icon="🎯" label="Mocks taken" value={mockCount} sub={avgMockAcc ? `${avgMockAcc}% avg accuracy` : "no data yet"} />
        <Stat icon="🏅" label="Predicted rank" value={rank.band.replace(" zone", "")} sub={mockCount ? "from mock average" : "take a mock"} />
      </div>

      {/* Today snapshot */}
      <div className="grid gap-3 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div className="display text-lg">Today's tasks</div>
            <Link to="/tasks" className="btn btn-ghost px-3 py-1.5 text-xs">Open →</Link>
          </div>
          {todayTasks.length ? (
            <>
              <div className="mb-3 flex items-center gap-3">
                <div className="flex-1"><div className="h-2 w-full overflow-hidden rounded-full" style={{ background: "var(--border)" }}><div className="h-full rounded-full" style={{ width: `${(tasksDone / todayTasks.length) * 100}%`, background: "var(--accent)" }} /></div></div>
                <div className="t-muted text-sm">{tasksDone}/{todayTasks.length}</div>
              </div>
              <div className="space-y-1.5">
                {todayTasks.slice(0, 5).map((t) => (
                  <div key={t.id} className="flex items-center gap-2 text-sm">
                    <span>{t.done ? "✅" : "⬜"}</span>
                    <span className={t.done ? "line-through opacity-60" : ""}>{t.title}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="t-muted text-sm">Your tasks for today are ready to generate. <Link to="/tasks" className="t-accent">Open the tasks page</Link> to begin.</div>
          )}
        </Card>
        <Card>
          <div className="display mb-2 text-lg">Subject progress</div>
          <div className="space-y-2.5">
            {SYLLABUS.map((s) => {
              const c = subjectCompletion(topicState, s.id);
              return (
                <div key={s.id}>
                  <div className="mb-1 flex justify-between text-xs"><span>{s.short}</span><span className="t-muted">{c.pct}%</span></div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ background: "var(--border)" }}>
                    <div className="h-full rounded-full" style={{ width: `${c.pct}%`, background: s.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Heatmap */}
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <div className="eyebrow mb-0.5">Consistency</div>
            <div className="display text-lg">Your 365-day study map</div>
          </div>
          <div className="badge">{consistency}% consistent</div>
        </div>
        <Heatmap />
      </Card>
    </motion.div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function FreezeButton() {
  const useFreezeDay = useStore((s) => s.useFreezeDay);
  const freezeDays = useStore((s) => s.freezeDays);
  const [msg, setMsg] = useState("");
  const left = 3 - freezeDays.length;
  return (
    <div className="text-right">
      <button
        className="btn"
        disabled={left <= 0}
        onClick={() => setMsg(useFreezeDay(todayISO()) ? "Freeze applied — streak protected 🧊" : "No freeze days left")}
      >
        🧊 Use freeze day ({left} left)
      </button>
      {msg && <div className="t-muted mt-1 text-xs">{msg}</div>}
    </div>
  );
}
