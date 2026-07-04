import { useState } from "react";
import { motion } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar as RBar } from "recharts";
import { Card, Empty, Field, Modal, SectionTitle, pageAnim } from "../components/ui";
import { mockAccuracy, mockMax, mockNegative, mockScore, useStore } from "../lib/store";
import { MOCK_SECTIONS_DEFAULT } from "../lib/data";
import { fmtDate, predictRank, todayISO } from "../lib/utils";
import type { MockSection } from "../lib/types";

const emptySections = (): MockSection[] =>
  MOCK_SECTIONS_DEFAULT.map((s) => ({ name: s.name, max: s.max, score: 0, attempted: 0, correct: 0, wrong: 0 }));

export default function Mocks() {
  const mocks = useStore((s) => s.mocks);
  const addMock = useStore((s) => s.addMock);
  const deleteMock = useStore((s) => s.deleteMock);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [date, setDate] = useState(todayISO());
  const [difficulty, setDifficulty] = useState<"easy" | "moderate" | "hard">("moderate");
  const [time, setTime] = useState(60);
  const [sections, setSections] = useState<MockSection[]>(emptySections());

  const setSec = (i: number, patch: Partial<MockSection>) =>
    setSections((prev) => prev.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));

  const save = () => {
    addMock({ name: name.trim() || `Mock #${mocks.length + 1}`, date, difficulty, timeTakenMin: time, sections });
    setName(""); setDate(todayISO()); setDifficulty("moderate"); setTime(60); setSections(emptySections());
    setOpen(false);
  };

  const ordered = [...mocks].sort((a, b) => a.date.localeCompare(b.date));
  const chartData = ordered.map((m) => ({
    date: fmtDate(m.date, { day: "numeric", month: "short" }),
    score: mockScore(m),
    accuracy: mockAccuracy(m),
  }));

  const avgAcc = mocks.length ? Math.round(mocks.reduce((a, m) => a + mockAccuracy(m), 0) / mocks.length) : 0;
  const bestScore = mocks.length ? Math.max(...mocks.map(mockScore)) : 0;
  const rank = predictRank(avgAcc);
  const improvement = ordered.length >= 2 ? mockScore(ordered[ordered.length - 1]) - mockScore(ordered[0]) : 0;

  // weak areas: average accuracy per section across mocks
  const sectionAcc: Record<string, { correct: number; attempted: number }> = {};
  for (const m of mocks) for (const s of m.sections) {
    sectionAcc[s.name] ??= { correct: 0, attempted: 0 };
    sectionAcc[s.name].correct += s.correct;
    sectionAcc[s.name].attempted += s.attempted;
  }
  const weakData = Object.entries(sectionAcc).map(([name, v]) => ({ name: name.split(" ")[0], accuracy: v.attempted ? Math.round((v.correct / v.attempted) * 100) : 0 }));

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <SectionTitle eyebrow="Test performance" title="Mock Tests" right={<button className="btn btn-accent" onClick={() => setOpen(true)}>+ Log mock</button>} />

      {mocks.length === 0 ? (
        <Empty icon="🎯" title="No mocks logged yet" sub="Log your first full-length mock to unlock score trends, accuracy charts, rank prediction and weak-area analysis." />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Card><div className="eyebrow">Mocks</div><div className="display text-2xl">{mocks.length}</div></Card>
            <Card><div className="eyebrow">Avg accuracy</div><div className="display text-2xl t-accent">{avgAcc}%</div></Card>
            <Card><div className="eyebrow">Best score</div><div className="display text-2xl">{bestScore}</div></Card>
            <Card><div className="eyebrow">Improvement</div><div className="display text-2xl">{improvement >= 0 ? "+" : ""}{improvement}</div></Card>
          </div>

          <Card>
            <div className="mb-2 flex items-center justify-between">
              <div className="display text-lg">Predicted rank zone</div>
              <div className="badge">🏅 {rank.band}</div>
            </div>
            <p className="t-muted text-sm">{rank.note}</p>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <div className="display mb-3 text-lg">Score & accuracy trend</div>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={chartData} margin={{ left: -20, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--muted)" }} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--muted)" }} />
                  <Tooltip contentStyle={{ background: "var(--panel-solid)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
                  <Line type="monotone" dataKey="score" stroke="var(--accent)" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="accuracy" stroke="#4ADE80" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </Card>
            <Card>
              <div className="display mb-3 text-lg">Section accuracy</div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={weakData} margin={{ left: -20, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--muted)" }} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--muted)" }} domain={[0, 100]} />
                  <Tooltip contentStyle={{ background: "var(--panel-solid)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
                  <RBar dataKey="accuracy" fill="var(--accent)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
              {weakData.length > 0 && (
                <p className="t-muted mt-2 text-xs">Weakest section: <strong>{[...weakData].sort((a, b) => a.accuracy - b.accuracy)[0]?.name}</strong>. Prioritise it this week.</p>
              )}
            </Card>
          </div>

          <Card>
            <div className="display mb-3 text-lg">History</div>
            <div className="space-y-2">
              {[...mocks].map((m) => (
                <div key={m.id} className="flex flex-wrap items-center gap-3 rounded-xl p-3 text-sm" style={{ border: "1px solid var(--border)" }}>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">{m.name}</div>
                    <div className="t-muted text-xs">{fmtDate(m.date)} · {m.difficulty} · {m.timeTakenMin} min</div>
                  </div>
                  <div className="text-center"><div className="display">{mockScore(m)}/{mockMax(m)}</div><div className="eyebrow">score</div></div>
                  <div className="text-center"><div className="display">{mockAccuracy(m)}%</div><div className="eyebrow">accuracy</div></div>
                  <div className="text-center"><div className="display text-rose-400">−{mockNegative(m)}</div><div className="eyebrow">negative</div></div>
                  <button className="btn btn-ghost px-2.5 py-1.5" onClick={() => deleteMock(m.id)}>🗑️</button>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Log a mock test" wide>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Name"><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Mock #1" /></Field>
            <Field label="Date"><input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Difficulty">
              <select className="input" value={difficulty} onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}>
                <option value="easy">Easy</option><option value="moderate">Moderate</option><option value="hard">Hard</option>
              </select>
            </Field>
            <Field label="Time taken (min)"><input type="number" className="input" value={time} onChange={(e) => setTime(+e.target.value)} /></Field>
          </div>
          <div className="eyebrow pt-1">Section-wise scores</div>
          {sections.map((s, i) => (
            <div key={s.name} className="rounded-xl p-3" style={{ border: "1px solid var(--border)" }}>
              <div className="mb-2 text-sm font-semibold">{s.name}</div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <label className="text-xs"><span className="t-muted">Score</span><input type="number" className="input mt-1 py-1.5" value={s.score} onChange={(e) => setSec(i, { score: +e.target.value })} /></label>
                <label className="text-xs"><span className="t-muted">Attempted</span><input type="number" className="input mt-1 py-1.5" value={s.attempted} onChange={(e) => setSec(i, { attempted: +e.target.value })} /></label>
                <label className="text-xs"><span className="t-muted">Correct</span><input type="number" className="input mt-1 py-1.5" value={s.correct} onChange={(e) => setSec(i, { correct: +e.target.value })} /></label>
                <label className="text-xs"><span className="t-muted">Wrong</span><input type="number" className="input mt-1 py-1.5" value={s.wrong} onChange={(e) => setSec(i, { wrong: +e.target.value })} /></label>
              </div>
            </div>
          ))}
          <button className="btn btn-accent w-full" onClick={save}>Save mock</button>
        </div>
      </Modal>
    </motion.div>
  );
}
