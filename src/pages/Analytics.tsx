import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart,
  PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { Card, Empty, SectionTitle, Stat, pageAnim } from "../components/ui";
import { last14Days } from "../components/Heatmap";
import { mockAccuracy, mockScore, subjectCompletion, totalStudyMinutes, useStore } from "../lib/store";
import { SYLLABUS } from "../lib/data";
import { addDays, consistencyScore, fmtDate, fmtHours, todayISO, weekdayOf } from "../lib/utils";

export default function Analytics() {
  const { studyLogs, topicState, mocks, profile } = useStore();

  const daily = useMemo(() => last14Days(studyLogs), [studyLogs]);

  const weekly = useMemo(() => {
    const out: { label: string; hours: number }[] = [];
    for (let w = 5; w >= 0; w--) {
      let min = 0;
      for (let d = 0; d < 7; d++) {
        const date = addDays(todayISO(), -(w * 7 + d));
        min += studyLogs[date]?.minutes ?? 0;
      }
      out.push({ label: w === 0 ? "This wk" : `${w}w ago`, hours: +(min / 60).toFixed(1) });
    }
    return out;
  }, [studyLogs]);

  const byWeekday = useMemo(() => {
    const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const sums = Array(7).fill(0);
    const counts = Array(7).fill(0);
    for (const [date, log] of Object.entries(studyLogs)) {
      const wd = weekdayOf(date);
      sums[wd] += log.minutes;
      counts[wd]++;
    }
    return names.map((n, i) => ({ day: n, hours: counts[i] ? +(sums[i] / counts[i] / 60).toFixed(1) : 0 }));
  }, [studyLogs]);

  const subjectData = SYLLABUS.map((s) => ({ subject: s.short, pct: subjectCompletion(topicState, s.id).pct, color: s.color }));

  const mockTrend = useMemo(
    () => [...mocks].sort((a, b) => a.date.localeCompare(b.date)).map((m) => ({ date: fmtDate(m.date, { day: "numeric", month: "short" }), score: mockScore(m), accuracy: mockAccuracy(m) })),
    [mocks]
  );

  const totalMin = totalStudyMinutes(studyLogs);
  const activeDays = Object.values(studyLogs).filter((l) => l.minutes >= 25).length;
  const avgPerActive = activeDays ? Math.round(totalMin / activeDays) : 0;
  const consistency = consistencyScore(profile, studyLogs);

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <SectionTitle eyebrow="Your numbers" title="Analytics" />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat icon="⏱️" label="Total studied" value={fmtHours(totalMin)} />
        <Stat icon="📆" label="Active days" value={activeDays} sub="≥25 min" />
        <Stat icon="📊" label="Avg / active day" value={fmtHours(avgPerActive)} />
        <Stat icon="🎯" label="Consistency" value={`${consistency}%`} accent />
      </div>

      <Card>
        <div className="display mb-3 text-lg">Daily study — last 14 days</div>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={daily} margin={{ left: -20, right: 8 }}>
            <defs>
              <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.5} />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="day" tick={{ fontSize: 10, fill: "var(--muted)" }} />
            <YAxis tick={{ fontSize: 11, fill: "var(--muted)" }} />
            <Tooltip contentStyle={{ background: "var(--panel-solid)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
            <Area type="monotone" dataKey="hours" stroke="var(--accent)" strokeWidth={2.5} fill="url(#g1)" />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="display mb-3 text-lg">Weekly hours (6 weeks)</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weekly} margin={{ left: -20, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: "var(--muted)" }} />
              <YAxis tick={{ fontSize: 11, fill: "var(--muted)" }} />
              <Tooltip contentStyle={{ background: "var(--panel-solid)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
              <Bar dataKey="hours" fill="#4ADE80" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <div className="display mb-3 text-lg">Avg hours by weekday</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byWeekday} margin={{ left: -20, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: "var(--muted)" }} />
              <YAxis tick={{ fontSize: 11, fill: "var(--muted)" }} />
              <Tooltip contentStyle={{ background: "var(--panel-solid)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
              <Bar dataKey="hours" fill="#8B8CF6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="display mb-3 text-lg">Subject completion</div>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={subjectData} outerRadius={90}>
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "var(--muted)" }} />
              <Radar dataKey="pct" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.35} />
              <Tooltip contentStyle={{ background: "var(--panel-solid)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
            </RadarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <div className="display mb-3 text-lg">Subject progress bars</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={subjectData} layout="vertical" margin={{ left: 10, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: "var(--muted)" }} />
              <YAxis type="category" dataKey="subject" tick={{ fontSize: 11, fill: "var(--muted)" }} width={70} />
              <Tooltip contentStyle={{ background: "var(--panel-solid)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
              <Bar dataKey="pct" radius={[0, 6, 6, 0]}>
                {subjectData.map((d) => <Cell key={d.subject} fill={d.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card>
        <div className="display mb-3 text-lg">Mock score & accuracy</div>
        {mockTrend.length === 0 ? (
          <Empty icon="🎯" title="No mock data" sub="Log mock tests to see your score and accuracy trends over time." />
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={mockTrend} margin={{ left: -20, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--muted)" }} />
              <YAxis tick={{ fontSize: 11, fill: "var(--muted)" }} />
              <Tooltip contentStyle={{ background: "var(--panel-solid)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
              <Line type="monotone" dataKey="score" stroke="var(--accent)" strokeWidth={2.5} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="accuracy" stroke="#4ADE80" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Card>
    </motion.div>
  );
}
