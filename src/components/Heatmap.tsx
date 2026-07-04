import { useMemo, useState } from "react";
import { useStore } from "../lib/store";
import { addDays, daysBetween, fmtDate, fmtHours, journeyDates, todayISO, weekdayOf } from "../lib/utils";

/* GitHub-style heatmap of the full 365-day journey. */
export default function Heatmap() {
  const profile = useStore((s) => s.profile);
  const logs = useStore((s) => s.studyLogs);
  const freezeDays = useStore((s) => s.freezeDays);
  const [tip, setTip] = useState<{ date: string; min: number } | null>(null);

  const { weeks, monthMarks } = useMemo(() => {
    const dates = journeyDates(profile);
    // pad the first week so columns start on Sunday
    const lead = weekdayOf(dates[0]);
    const padded: (string | null)[] = [...Array(lead).fill(null), ...dates];
    const weeks: (string | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) weeks.push(padded.slice(i, i + 7));
    const monthMarks: { idx: number; label: string }[] = [];
    let lastMonth = -1;
    weeks.forEach((wk, i) => {
      const first = wk.find(Boolean) as string | undefined;
      if (!first) return;
      const m = new Date(first + "T00:00").getMonth();
      if (m !== lastMonth) {
        monthMarks.push({ idx: i, label: new Date(first + "T00:00").toLocaleString("en-IN", { month: "short" }) });
        lastMonth = m;
      }
    });
    return { weeks, monthMarks };
  }, [profile]);

  const target = profile.dailyTargetHours * 60;
  const today = todayISO();

  const cellColor = (d: string) => {
    const min = logs[d]?.minutes ?? 0;
    if (freezeDays.includes(d)) return "rgba(56,189,248,0.55)"; // freeze = ice blue
    if (min === 0) return d > today ? "transparent" : "var(--border)";
    const ratio = min / target;
    if (ratio < 0.35) return "rgba(74,222,128,0.28)";
    if (ratio < 0.7) return "rgba(74,222,128,0.5)";
    if (ratio < 1) return "rgba(74,222,128,0.75)";
    return "#4ADE80";
  };

  return (
    <div>
      <div className="overflow-x-auto pb-2">
        <div className="inline-block">
          <div className="mb-1 flex text-[10px] font-semibold" style={{ color: "var(--muted)" }}>
            {monthMarks.map((m, i) => {
              const prev = i === 0 ? 0 : monthMarks[i - 1].idx;
              return (
                <span key={`${m.label}-${m.idx}`} style={{ marginLeft: i === 0 ? m.idx * 13 : (m.idx - prev - 1) * 13, width: 13 }}>
                  {m.label}
                </span>
              );
            })}
          </div>
          <div className="flex gap-[3px]">
            {weeks.map((wk, wi) => (
              <div key={wi} className="flex flex-col gap-[3px]">
                {wk.map((d, di) =>
                  d === null ? (
                    <div key={di} className="h-[10px] w-[10px]" />
                  ) : (
                    <div
                      key={d}
                      className="h-[10px] w-[10px] cursor-pointer rounded-[3px] transition-transform hover:scale-125"
                      style={{
                        background: cellColor(d),
                        outline: d === today ? "1.5px solid var(--accent)" : d > today ? "1px dashed var(--border)" : "none",
                        outlineOffset: 1,
                      }}
                      onMouseEnter={() => setTip({ date: d, min: logs[d]?.minutes ?? 0 })}
                      onMouseLeave={() => setTip(null)}
                    />
                  )
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]" style={{ color: "var(--muted)" }}>
        <div className="h-4">
          {tip ? (
            <span>
              <strong style={{ color: "var(--text)" }}>{fmtDate(tip.date)}</strong> — {tip.min > 0 ? fmtHours(tip.min) + " studied" : freezeDays.includes(tip.date) ? "freeze day 🧊" : tip.date > today ? `${daysBetween(today, tip.date)} days away` : "no study logged"}
            </span>
          ) : (
            <span>Hover a square to see that day. Journey: {fmtDate(profile.startDate)} → {fmtDate(profile.examDate)}</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          Less
          {["var(--border)", "rgba(74,222,128,0.28)", "rgba(74,222,128,0.5)", "rgba(74,222,128,0.75)", "#4ADE80"].map((c) => (
            <span key={c} className="h-[10px] w-[10px] rounded-[3px]" style={{ background: c }} />
          ))}
          More
        </div>
      </div>
    </div>
  );
}

export function last14Days(logs: Record<string, { minutes: number }>) {
  const out: { day: string; hours: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = addDays(todayISO(), -i);
    out.push({ day: fmtDate(d, { day: "numeric", month: "short" }), hours: +((logs[d]?.minutes ?? 0) / 60).toFixed(1) });
  }
  return out;
}
