import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Card, SectionTitle, pageAnim } from "../components/ui";
import { useStore } from "../lib/store";
import { buildPlan, daysBetween, fmtDate, todayISO } from "../lib/utils";
import { SUBJECT_LABELS } from "../lib/data";

const SUBJECT_COLOR: Record<string, string> = {
  quant: "#FFB454",
  reasoning: "#8B8CF6",
  english: "#4ADE80",
  ga: "#F87171",
  computer: "#38BDF8",
};

export default function Planner() {
  const profile = useStore((s) => s.profile);
  const topicState = useStore((s) => s.topicState);
  const [range, setRange] = useState<"7" | "30" | "all">("30");

  const remainingDays = Math.max(1, daysBetween(todayISO(), profile.examDate));
  const daysWanted = range === "7" ? 7 : range === "30" ? 30 : Math.min(remainingDays + 1, 366);

  const plan = useMemo(
    () => buildPlan(profile, topicState, todayISO(), daysWanted),
    [profile, topicState, daysWanted]
  );

  const activeDays = plan.filter((d) => !d.off && d.topics.length);
  const scheduledHours = plan.reduce((a, d) => a + d.topics.reduce((x, t) => x + t.hours, 0), 0);
  const lastScheduled = activeDays.length ? activeDays[activeDays.length - 1].date : null;

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <SectionTitle
        eyebrow="Adaptive study planner"
        title="Your Plan"
        right={
          <div className="flex gap-1.5">
            {(["7", "30", "all"] as const).map((r) => (
              <button key={r} className={`chip ${range === r ? "on" : ""}`} onClick={() => setRange(r)}>
                {r === "all" ? "Full journey" : `Next ${r}`}
              </button>
            ))}
          </div>
        }
      />

      <Card>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div><div className="eyebrow">Remaining days</div><div className="display text-2xl">{remainingDays}</div></div>
          <div><div className="eyebrow">Study days shown</div><div className="display text-2xl">{activeDays.length}</div></div>
          <div><div className="eyebrow">Hours scheduled</div><div className="display text-2xl">{Math.round(scheduledHours)}h</div></div>
          <div><div className="eyebrow">Syllabus finishes</div><div className="display text-lg">{lastScheduled ? fmtDate(lastScheduled) : "— all done"}</div></div>
        </div>
        <p className="t-muted mt-3 text-sm">
          This plan is regenerated live from today forward. Miss a day and the remaining topics automatically redistribute across your future study days — no manual editing needed. Weak subjects get a 25% time buffer and earlier slots.
        </p>
      </Card>

      <div className="space-y-2.5">
        {plan.map((day) => {
          const isToday = day.date === todayISO();
          if (day.off) {
            return (
              <div key={day.date} className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm" style={{ border: "1px dashed var(--border)", color: "var(--muted)" }}>
                <span className="font-mono text-xs">{fmtDate(day.date, { day: "numeric", month: "short", weekday: "short" })}</span>
                <span>Rest day 🌙</span>
              </div>
            );
          }
          const dayHours = day.topics.reduce((a, t) => a + t.hours, 0);
          return (
            <Card key={day.date} className={isToday ? "ring-2" : ""} {...(isToday ? { style: { borderColor: "var(--accent)" } } : {})}>
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm">{fmtDate(day.date, { day: "numeric", month: "short", weekday: "short" })}</span>
                  {isToday && <span className="badge">Today</span>}
                </div>
                <span className="t-muted text-xs">{Math.round(dayHours * 10) / 10}h planned</span>
              </div>
              <div className="space-y-1.5">
                {day.topics.length === 0 ? (
                  <div className="t-muted text-sm">Buffer / revision day — syllabus already covered.</div>
                ) : (
                  day.topics.map((t, i) => (
                    <div key={i} className="flex items-center gap-2.5 text-sm">
                      <span className="h-2 w-2 rounded-full" style={{ background: SUBJECT_COLOR[t.subject] }} />
                      <span className="min-w-0 flex-1 truncate">{t.topicName}</span>
                      <span className="t-muted hidden text-xs sm:inline">{SUBJECT_LABELS[t.subject]}</span>
                      <span className="t-muted text-xs">{t.hours}h</span>
                    </div>
                  ))
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </motion.div>
  );
}
