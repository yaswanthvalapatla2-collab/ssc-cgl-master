import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Card, Modal, Ring, SectionTitle, pageAnim } from "../components/ui";
import { useStore } from "../lib/store";
import { fmtHours, renderMarkdown, todayISO } from "../lib/utils";
import { playAmbient, stopAmbient, setAmbientVolume, chime, type Ambient } from "../lib/sound";

const PRESETS = [
  { label: "25 min", focus: 25, brk: 5 },
  { label: "50 min", focus: 50, brk: 10 },
  { label: "90 min", focus: 90, brk: 20 },
];

const AMBIENTS: { id: Ambient; label: string; icon: string }[] = [
  { id: "rain", label: "Rain", icon: "🌧️" },
  { id: "forest", label: "Forest", icon: "🌲" },
  { id: "library", label: "Library", icon: "📖" },
  { id: "white", label: "White noise", icon: "🌊" },
];

export default function Session() {
  const logStudy = useStore((s) => s.logStudy);
  const studyLogs = useStore((s) => s.studyLogs);
  const notes = useStore((s) => s.notes);
  const addNote = useStore((s) => s.addNote);
  const updateNote = useStore((s) => s.updateNote);
  const deleteNote = useStore((s) => s.deleteNote);
  const profile = useStore((s) => s.profile);

  const [focusMin, setFocusMin] = useState(25);
  const [breakMin, setBreakMin] = useState(5);
  const [custom, setCustom] = useState(25);
  const [phase, setPhase] = useState<"focus" | "break">("focus");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [ambient, setAmbient] = useState<Ambient | null>(null);
  const [volume, setVolume] = useState(0.35);
  const [noteOpen, setNoteOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [draft, setDraft] = useState({ title: "", body: "", color: "amber" as "amber" | "green" | "violet" | "sky" });
  const [preview, setPreview] = useState(false);

  const totalSecs = (phase === "focus" ? focusMin : breakMin) * 60;
  const tickRef = useRef<number>();

  useEffect(() => {
    if (!running) return;
    tickRef.current = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(tickRef.current);
          handlePhaseEnd();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(tickRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, phase]);

  const handlePhaseEnd = () => {
    chime();
    setRunning(false);
    if (phase === "focus") {
      logStudy(focusMin, { pomodoro: true });
      setPhase("break");
      setSecondsLeft(breakMin * 60);
    } else {
      setPhase("focus");
      setSecondsLeft(focusMin * 60);
    }
  };

  const selectPreset = (f: number, b: number) => {
    setRunning(false);
    setFocusMin(f);
    setBreakMin(b);
    setPhase("focus");
    setSecondsLeft(f * 60);
  };

  const applyCustom = () => selectPreset(custom, Math.max(3, Math.round(custom / 5)));

  const toggleAmbient = (a: Ambient) => {
    if (ambient === a) {
      stopAmbient();
      setAmbient(null);
    } else {
      playAmbient(a);
      setAmbientVolume(volume);
      setAmbient(a);
    }
  };

  useEffect(() => () => stopAmbient(), []);
  useEffect(() => setAmbientVolume(volume), [volume]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const pct = totalSecs ? ((totalSecs - secondsLeft) / totalSecs) * 100 : 0;
  const todayMin = studyLogs[todayISO()]?.minutes ?? 0;

  const saveNote = () => {
    if (!draft.title.trim() && !draft.body.trim()) return;
    if (editId) updateNote(editId, draft);
    else addNote({ ...draft, pinned: false });
    setDraft({ title: "", body: "", color: "amber" });
    setEditId(null);
    setPreview(false);
    setNoteOpen(false);
  };

  const timerBlock = (
    <div className="flex flex-col items-center">
      <div className="relative">
        <Ring
          pct={pct}
          size={fullscreen ? 300 : 240}
          stroke={fullscreen ? 16 : 12}
          color={phase === "focus" ? "var(--accent)" : "#4ADE80"}
          label={
            <span className="font-mono tabular-nums" style={{ fontFamily: "'JetBrains Mono Variable', monospace" }}>
              {mm}:{ss}
            </span>
          }
          sub={phase === "focus" ? "focus" : "break"}
        />
      </div>
      <div className="mt-6 flex items-center gap-3">
        <button className="btn btn-accent px-6" onClick={() => setRunning((r) => !r)}>
          {running ? "⏸ Pause" : "▶ Start"}
        </button>
        <button
          className="btn"
          onClick={() => {
            setRunning(false);
            setPhase("focus");
            setSecondsLeft(focusMin * 60);
          }}
        >
          ↺ Reset
        </button>
        <button className="btn" onClick={() => setFullscreen((f) => !f)}>
          {fullscreen ? "✕ Exit" : "⛶ Focus"}
        </button>
      </div>
    </div>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 p-6" style={{ background: "var(--bg)" }}>
        <div className="eyebrow">Focus mode · {profile.examName}</div>
        {timerBlock}
        <div className="flex flex-wrap justify-center gap-2">
          {AMBIENTS.map((a) => (
            <button key={a.id} className={`chip ${ambient === a.id ? "on" : ""}`} onClick={() => toggleAmbient(a.id)}>
              {a.icon} {a.label}
            </button>
          ))}
        </div>
        <div className="t-muted text-sm">{fmtHours(todayMin)} studied today</div>
      </div>
    );
  }

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <SectionTitle eyebrow="Deep work" title="Study Session" right={<div className="badge">⏱️ {fmtHours(todayMin)} today</div>} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="flex flex-col items-center">
          <div className="mb-4 flex gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                className={`chip ${focusMin === p.focus ? "on" : ""}`}
                onClick={() => selectPreset(p.focus, p.brk)}
              >
                {p.label}
              </button>
            ))}
            <div className="flex items-center gap-1">
              <input type="number" min={5} max={180} value={custom} onChange={(e) => setCustom(+e.target.value)} className="input w-16 px-2 py-1.5 text-center text-xs" />
              <button className="chip" onClick={applyCustom}>Set</button>
            </div>
          </div>
          {timerBlock}
        </Card>

        <div className="space-y-4">
          <Card>
            <div className="display mb-3 text-lg">Ambient sound</div>
            <div className="grid grid-cols-2 gap-2">
              {AMBIENTS.map((a) => (
                <button key={a.id} className={`glass card-pad flex items-center gap-2 text-sm ${ambient === a.id ? "ring-1" : ""}`} style={ambient === a.id ? { borderColor: "var(--accent)" } : {}} onClick={() => toggleAmbient(a.id)}>
                  <span className="text-lg">{a.icon}</span> {a.label}
                  {ambient === a.id && <span className="ml-auto text-xs t-accent">playing</span>}
                </button>
              ))}
            </div>
            <div className="mt-3">
              <div className="eyebrow mb-1.5">Volume</div>
              <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => setVolume(+e.target.value)} />
            </div>
            <p className="t-muted mt-2 text-xs">Sounds are generated on your device — no downloads, fully offline.</p>
          </Card>

          <Card>
            <div className="mb-2 flex items-center justify-between">
              <div className="display text-lg">Session notes</div>
              <button className="btn btn-accent px-3 py-1.5 text-xs" onClick={() => { setEditId(null); setDraft({ title: "", body: "", color: "amber" }); setNoteOpen(true); }}>+ New</button>
            </div>
            {notes.length === 0 ? (
              <p className="t-muted text-sm">Capture quick markdown notes while you study. Use **bold**, *italic*, ==highlight==, and - lists.</p>
            ) : (
              <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                {notes.map((n) => (
                  <div key={n.id} className="rounded-xl p-3" style={{ background: "var(--border)" }}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold">{n.title || "Untitled"}</div>
                      <div className="flex gap-1">
                        <button className="text-xs opacity-70 hover:opacity-100" onClick={() => { setEditId(n.id); setDraft({ title: n.title, body: n.body, color: n.color }); setNoteOpen(true); }}>✏️</button>
                        <button className="text-xs opacity-70 hover:opacity-100" onClick={() => deleteNote(n.id)}>🗑️</button>
                      </div>
                    </div>
                    <div className="md mt-1 text-sm" dangerouslySetInnerHTML={{ __html: renderMarkdown(n.body) }} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <Modal open={noteOpen} onClose={() => setNoteOpen(false)} title={editId ? "Edit note" : "New note"} wide>
        <div className="space-y-3">
          <input className="input" placeholder="Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          {preview ? (
            <div className="md glass card-pad min-h-[160px] text-sm" dangerouslySetInnerHTML={{ __html: renderMarkdown(draft.body || "*Nothing to preview yet.*") }} />
          ) : (
            <textarea className="input min-h-[160px] font-mono text-sm" placeholder="Write in markdown…" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
          )}
          <div className="flex items-center justify-between">
            <button className="btn btn-ghost px-3 py-1.5 text-xs" onClick={() => setPreview((p) => !p)}>{preview ? "✏️ Edit" : "👁️ Preview"}</button>
            <button className="btn btn-accent" onClick={saveNote}>Save note</button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
