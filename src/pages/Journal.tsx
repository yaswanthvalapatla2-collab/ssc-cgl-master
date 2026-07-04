import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Card, Field, RatingDots, SectionTitle, pageAnim } from "../components/ui";
import { useStore } from "../lib/store";
import { addDays, fmtDate, productivityScore, todayISO } from "../lib/utils";

export default function Journal() {
  const journal = useStore((s) => s.journal);
  const setJournal = useStore((s) => s.setJournal);
  const studyLogs = useStore((s) => s.studyLogs);
  const tasks = useStore((s) => s.tasks);
  const profile = useStore((s) => s.profile);
  const [date, setDate] = useState(todayISO());

  const entry = journal[date] ?? { mood: 0, focus: 0, energy: 0, sleep: 0, distractions: 0, timeWastedMin: 0, note: "" };
  const isToday = date === todayISO();

  const dayTasks = tasks[date] ?? [];
  const tasksDone = dayTasks.filter((t) => t.done).length;
  const todayMin = studyLogs[date]?.minutes ?? 0;
  const productivity = productivityScore(profile.dailyTargetHours, todayMin, tasksDone, dayTasks.length, entry.distractions);

  // 7-day rollup for weekly review
  const weekReview = useMemo(() => {
    let min = 0, moodSum = 0, moodDays = 0, distract = 0, wasted = 0;
    for (let i = 0; i < 7; i++) {
      const d = addDays(todayISO(), -i);
      min += studyLogs[d]?.minutes ?? 0;
      const e = journal[d];
      if (e?.mood) { moodSum += e.mood; moodDays++; }
      distract += e?.distractions ?? 0;
      wasted += e?.timeWastedMin ?? 0;
    }
    return { hours: Math.round(min / 60), avgMood: moodDays ? (moodSum / moodDays).toFixed(1) : "—", distract, wasted };
  }, [studyLogs, journal]);

  const suggestions = useMemo(() => buildSuggestions(entry, productivity, todayMin, profile.dailyTargetHours), [entry, productivity, todayMin, profile.dailyTargetHours]);

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <SectionTitle
        eyebrow="Reflect & improve"
        title="Study Journal"
        right={
          <div className="flex items-center gap-1.5">
            <button className="btn btn-ghost px-3 py-1.5" onClick={() => setDate(addDays(date, -1))}>←</button>
            <button className="chip" onClick={() => setDate(todayISO())}>{isToday ? "Today" : fmtDate(date, { day: "numeric", month: "short" })}</button>
            <button className="btn btn-ghost px-3 py-1.5" disabled={date >= todayISO()} onClick={() => setDate(addDays(date, 1))}>→</button>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="display mb-4 text-lg">How did today feel?</div>
          <div className="space-y-4">
            {([["mood", "Mood 😊"], ["focus", "Focus 🎯"], ["energy", "Energy ⚡"], ["sleep", "Sleep quality 😴"]] as const).map(([k, label]) => (
              <div key={k} className="flex items-center justify-between">
                <span className="text-sm">{label}</span>
                <RatingDots value={entry[k]} onChange={(v) => setJournal(date, { [k]: v })} />
              </div>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Field label="Distractions (count)">
              <input type="number" className="input" value={entry.distractions} onChange={(e) => setJournal(date, { distractions: Math.max(0, +e.target.value) })} />
            </Field>
            <Field label="Time wasted (min)">
              <input type="number" className="input" value={entry.timeWastedMin} onChange={(e) => setJournal(date, { timeWastedMin: Math.max(0, +e.target.value) })} />
            </Field>
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <div className="mb-2 flex items-center justify-between">
              <div className="display text-lg">Productivity score</div>
              <div className="display text-3xl t-accent">{productivity}</div>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full" style={{ background: "var(--border)" }}>
              <div className="h-full rounded-full" style={{ width: `${productivity}%`, background: "var(--accent)" }} />
            </div>
            <div className="t-muted mt-2 text-xs">Based on hours studied, tasks completed and distractions for {isToday ? "today" : "this day"}.</div>
          </Card>

          <Card>
            <div className="display mb-2 text-lg">💡 Suggestions</div>
            <ul className="space-y-1.5 text-sm">
              {suggestions.map((s, i) => (
                <li key={i} className="flex gap-2"><span>→</span><span className="t-muted">{s}</span></li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <Card>
        <Field label="Reflection — what worked, what to change tomorrow">
          <textarea className="input min-h-[100px]" value={entry.note} onChange={(e) => setJournal(date, { note: e.target.value })} placeholder="A few honest lines go a long way…" />
        </Field>
      </Card>

      <Card>
        <div className="display mb-3 text-lg">📅 This week in review</div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div><div className="eyebrow">Hours</div><div className="display text-2xl">{weekReview.hours}h</div></div>
          <div><div className="eyebrow">Avg mood</div><div className="display text-2xl">{weekReview.avgMood}</div></div>
          <div><div className="eyebrow">Distractions</div><div className="display text-2xl">{weekReview.distract}</div></div>
          <div><div className="eyebrow">Time wasted</div><div className="display text-2xl">{Math.round(weekReview.wasted / 60)}h</div></div>
        </div>
      </Card>
    </motion.div>
  );
}

function buildSuggestions(
  entry: { mood: number; focus: number; energy: number; sleep: number; distractions: number; timeWastedMin: number },
  productivity: number,
  todayMin: number,
  targetHours: number
): string[] {
  const out: string[] = [];
  if (todayMin < targetHours * 60 * 0.5) out.push("You're below half your daily target — try one more focused 50-minute block before the day ends.");
  if (entry.sleep > 0 && entry.sleep <= 2) out.push("Low sleep quality drags focus. Protect a fixed sleep window tonight — memory consolidates during deep sleep.");
  if (entry.focus > 0 && entry.focus <= 2) out.push("Focus felt low. Switch to the 25-minute Pomodoro and remove your phone from the room.");
  if (entry.distractions >= 4) out.push("High distraction count today. Batch your phone checks into scheduled 5-minute windows.");
  if (entry.timeWastedMin >= 90) out.push(`You logged ${Math.round(entry.timeWastedMin / 60)}h wasted — reclaim even half of it and you'd hit your target comfortably.`);
  if (entry.energy > 0 && entry.energy <= 2) out.push("Energy was low — a short walk, water, and a protein snack beat another coffee.");
  if (productivity >= 80) out.push("Strong day. Lock in this routine and repeat it tomorrow — consistency compounds.");
  if (out.length === 0) out.push("Fill in today's ratings to get personalised suggestions for tomorrow.");
  return out.slice(0, 4);
}
