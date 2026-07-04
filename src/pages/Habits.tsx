import { useState } from "react";
import { motion } from "framer-motion";
import { Card, SectionTitle, pageAnim } from "../components/ui";
import { useStore } from "../lib/store";
import { addDays, fmtDate, todayISO, weekdayOf } from "../lib/utils";

export default function Habits() {
  const habits = useStore((s) => s.habits);
  const habitLog = useStore((s) => s.habitLog);
  const toggleHabit = useStore((s) => s.toggleHabit);
  const bumpCount = useStore((s) => s.bumpCount);
  const [weekOffset, setWeekOffset] = useState(0);

  const today = todayISO();
  const base = addDays(today, weekOffset * 7);
  const monday = addDays(base, -((weekdayOf(base) + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i));

  const doneToday = habits.filter((h) => {
    const v = habitLog[today]?.[h.id] ?? 0;
    return h.kind === "count" ? v >= (h.target ?? 1) : v > 0;
  }).length;

  const streakFor = (habitId: string, target: number, kind: string) => {
    let s = 0;
    for (let i = 0; ; i++) {
      const d = addDays(today, -i);
      const v = habitLog[d]?.[habitId] ?? 0;
      const ok = kind === "count" ? v >= target : v > 0;
      if (i === 0 && !ok) continue; // today may be incomplete, don't break
      if (ok) s++;
      else break;
    }
    return s;
  };

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <SectionTitle eyebrow="Daily discipline" title="Habits" right={<div className="badge">{doneToday}/{habits.length} today</div>} />

      {/* Today quick toggles */}
      <Card>
        <div className="display mb-3 text-lg">Today</div>
        <div className="grid gap-2 sm:grid-cols-2">
          {habits.map((h) => {
            const v = habitLog[today]?.[h.id] ?? 0;
            const done = h.kind === "count" ? v >= (h.target ?? 1) : v > 0;
            const streak = streakFor(h.id, h.target ?? 1, h.kind);
            return (
              <div key={h.id} className="flex items-center gap-3 rounded-xl p-3" style={{ background: done ? "var(--accent-soft)" : "var(--border)" }}>
                <span className="text-xl">{h.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold">{h.name}</div>
                  <div className="t-muted text-xs">🔥 {streak}d streak</div>
                </div>
                {h.kind === "count" ? (
                  <div className="flex items-center gap-2">
                    <button className="btn px-2.5 py-1" onClick={() => bumpCount(today, h.id, -1)}>−</button>
                    <span className="display w-12 text-center text-sm">{v}/{h.target}</span>
                    <button className="btn px-2.5 py-1" onClick={() => bumpCount(today, h.id, 1)}>+</button>
                  </div>
                ) : (
                  <input type="checkbox" className="check h-6 w-6" checked={done} onChange={() => toggleHabit(today, h.id)} />
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Weekly grid */}
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <div className="display text-lg">Weekly view</div>
          <div className="flex items-center gap-1.5">
            <button className="btn btn-ghost px-3 py-1.5" onClick={() => setWeekOffset((w) => w - 1)}>←</button>
            <span className="t-muted text-xs">{fmtDate(monday, { day: "numeric", month: "short" })}</span>
            <button className="btn btn-ghost px-3 py-1.5" disabled={weekOffset >= 0} onClick={() => setWeekOffset((w) => Math.min(0, w + 1))}>→</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className="p-2 text-left text-xs font-semibold t-muted">Habit</th>
                {week.map((d) => (
                  <th key={d} className="p-2 text-center text-[10px] font-semibold t-muted">
                    {fmtDate(d, { weekday: "short" })}<br />{fmtDate(d, { day: "numeric" })}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {habits.map((h) => (
                <tr key={h.id}>
                  <td className="p-2 text-sm">{h.icon} {h.name}</td>
                  {week.map((d) => {
                    const v = habitLog[d]?.[h.id] ?? 0;
                    const done = h.kind === "count" ? v >= (h.target ?? 1) : v > 0;
                    const future = d > today;
                    return (
                      <td key={d} className="p-1.5 text-center">
                        <button
                          disabled={future}
                          onClick={() => (h.kind === "count" ? bumpCount(d, h.id, done ? -(h.target ?? 1) : h.target ?? 1) : toggleHabit(d, h.id))}
                          className="mx-auto flex h-7 w-7 items-center justify-center rounded-lg text-xs transition-all"
                          style={{ background: done ? "var(--accent)" : "var(--border)", color: done ? "#131313" : "var(--muted)", opacity: future ? 0.3 : 1 }}
                        >
                          {done ? "✓" : h.kind === "count" ? v || "" : ""}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </motion.div>
  );
}
