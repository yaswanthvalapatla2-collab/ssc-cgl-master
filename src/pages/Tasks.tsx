import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, Empty, SectionTitle, pageAnim } from "../components/ui";
import { useStore } from "../lib/store";
import { addDays, fmtDate, todayISO } from "../lib/utils";
import type { TaskType } from "../lib/types";

const TYPE_META: Record<TaskType, { icon: string; label: string }> = {
  theory: { icon: "📖", label: "Theory" },
  practice: { icon: "✍️", label: "Practice" },
  revision: { icon: "🔁", label: "Revision" },
  mock: { icon: "🎯", label: "Mock" },
  pyq: { icon: "📜", label: "PYQ" },
  vocabulary: { icon: "🔤", label: "Vocabulary" },
  "current-affairs": { icon: "🌏", label: "Current Affairs" },
  quiz: { icon: "⚡", label: "Quiz" },
};

export default function Tasks() {
  const [date, setDate] = useState(todayISO());
  const tasks = useStore((s) => s.tasks[date] ?? []);
  const ensureTasks = useStore((s) => s.ensureTasks);
  const toggleTask = useStore((s) => s.toggleTask);

  useEffect(() => {
    ensureTasks(date);
  }, [date, ensureTasks]);

  const done = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const isToday = date === todayISO();

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <SectionTitle
        eyebrow="Auto-generated from your plan"
        title="Daily Tasks"
        right={
          <div className="flex items-center gap-1.5">
            <button className="btn btn-ghost px-3 py-1.5" onClick={() => setDate(addDays(date, -1))}>←</button>
            <button className="chip" onClick={() => setDate(todayISO())}>{isToday ? "Today" : fmtDate(date, { day: "numeric", month: "short" })}</button>
            <button className="btn btn-ghost px-3 py-1.5" onClick={() => setDate(addDays(date, 1))}>→</button>
          </div>
        }
      />

      <Card>
        <div className="flex items-center gap-4">
          <div className="display text-4xl">{pct}%</div>
          <div className="flex-1">
            <div className="mb-1 flex justify-between text-sm"><span>{done} of {tasks.length} done</span>{pct === 100 && <span className="t-accent">All clear! 🎉</span>}</div>
            <div className="h-2.5 w-full overflow-hidden rounded-full" style={{ background: "var(--border)" }}>
              <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: "var(--accent)" }} />
            </div>
          </div>
        </div>
      </Card>

      {tasks.length === 0 ? (
        <Empty icon="🗓️" title="No tasks for this day" sub="This is likely a rest day, or before your journey started." />
      ) : (
        <Card>
          <div className="space-y-2">
            {tasks.map((t) => {
              const meta = TYPE_META[t.type];
              return (
                <label key={t.id} className="flex cursor-pointer items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-[var(--accent-soft)]" style={{ border: "1px solid var(--border)" }}>
                  <input type="checkbox" className="check" checked={t.done} onChange={() => toggleTask(date, t.id)} />
                  <span className="text-lg">{meta.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className={`text-sm font-medium ${t.done ? "line-through opacity-60" : ""}`}>{t.title}</div>
                    <div className="eyebrow">{meta.label}</div>
                  </div>
                </label>
              );
            })}
          </div>
        </Card>
      )}
    </motion.div>
  );
}
