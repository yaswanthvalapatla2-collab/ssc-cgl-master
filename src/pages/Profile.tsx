import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Card, Field, SectionTitle, Stat, pageAnim } from "../components/ui";
import { completionPct, totalStudyMinutes, useStore } from "../lib/store";
import { SYLLABUS } from "../lib/data";
import { computeStreak, daysBetween, fmtDate, fmtHours, todayISO } from "../lib/utils";
import type { SubjectId } from "../lib/types";

export default function Profile() {
  const { profile, updateProfile, studyLogs, topicState, freezeDays, mocks } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState(profile);

  const streak = computeStreak(profile, studyLogs, freezeDays);
  const totalMin = totalStudyMinutes(studyLogs);
  const comp = completionPct(topicState);
  const daysIn = Math.max(1, daysBetween(profile.startDate, todayISO()) + 1);

  const onPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updateProfile({ photo: reader.result as string });
    reader.readAsDataURL(file);
  };

  const toggleSubject = (list: "weakSubjects" | "strongSubjects", id: SubjectId) => {
    const other = list === "weakSubjects" ? "strongSubjects" : "weakSubjects";
    setForm((f) => {
      const has = f[list].includes(id);
      return {
        ...f,
        [list]: has ? f[list].filter((x) => x !== id) : [...f[list], id],
        [other]: f[other].filter((x) => x !== id),
      };
    });
  };

  const save = () => { updateProfile(form); setEdit(false); };

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <SectionTitle eyebrow="Your identity" title="Profile" right={<button className="btn" onClick={() => { setForm(profile); setEdit((e) => !e); }}>{edit ? "Cancel" : "✏️ Edit"}</button>} />

      <Card>
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          <button className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl" onClick={() => fileRef.current?.click()} style={{ background: "var(--accent-soft)" }}>
            {profile.photo ? (
              <img src={profile.photo} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-4xl">{(profile.name || "S")[0].toUpperCase()}</span>
            )}
            <span className="absolute inset-x-0 bottom-0 bg-black/50 py-0.5 text-center text-[10px] text-white">Change</span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPhoto} />
          <div className="flex-1 text-center sm:text-left">
            <div className="display text-2xl">{profile.name || "Aspirant"}</div>
            <div className="t-muted">{profile.examName}</div>
            <div className="mt-2 flex flex-wrap justify-center gap-1.5 sm:justify-start">
              <span className="badge">🎯 {fmtDate(profile.examDate)}</span>
              <span className="badge">📅 Day {daysIn}</span>
              <span className="badge">🔥 {streak.current}-day streak</span>
              <span className="badge">🌅 {profile.preferredTime}</span>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat icon="⏱️" label="Total hours" value={fmtHours(totalMin)} />
        <Stat icon="📚" label="Syllabus" value={`${comp}%`} accent />
        <Stat icon="🎯" label="Mocks" value={mocks.length} />
        <Stat icon="🏆" label="Longest streak" value={`${streak.longest}d`} />
      </div>

      {edit ? (
        <Card>
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name"><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
              <Field label="Exam name"><input className="input" value={form.examName} onChange={(e) => setForm({ ...form, examName: e.target.value })} /></Field>
              <Field label="Start date"><input type="date" className="input" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></Field>
              <Field label="Exam date"><input type="date" className="input" value={form.examDate} onChange={(e) => setForm({ ...form, examDate: e.target.value })} /></Field>
            </div>
            <Field label="Daily target hours">
              <input type="range" min={2} max={14} value={form.dailyTargetHours} onChange={(e) => setForm({ ...form, dailyTargetHours: +e.target.value })} />
              <div className="t-muted mt-1 text-xs">{form.dailyTargetHours} hours/day</div>
            </Field>
            <Field label="Preferred study time">
              <div className="flex gap-2">
                {(["morning", "afternoon", "night"] as const).map((p) => (
                  <button key={p} className={`chip flex-1 justify-center ${form.preferredTime === p ? "on" : ""}`} onClick={() => setForm({ ...form, preferredTime: p })}>{p}</button>
                ))}
              </div>
            </Field>
            <div>
              <div className="eyebrow mb-2">Weak subjects</div>
              <div className="flex flex-wrap gap-1.5">
                {SYLLABUS.map((s) => <button key={s.id} className={`chip ${form.weakSubjects.includes(s.id) ? "on" : ""}`} onClick={() => toggleSubject("weakSubjects", s.id)}>{s.short}</button>)}
              </div>
            </div>
            <div>
              <div className="eyebrow mb-2">Strong subjects</div>
              <div className="flex flex-wrap gap-1.5">
                {SYLLABUS.map((s) => <button key={s.id} className={`chip ${form.strongSubjects.includes(s.id) ? "on" : ""}`} onClick={() => toggleSubject("strongSubjects", s.id)}>{s.short}</button>)}
              </div>
            </div>
            <button className="btn btn-accent w-full" onClick={save}>Save changes</button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <Card>
            <div className="eyebrow mb-2">Weak subjects — extra focus</div>
            <div className="flex flex-wrap gap-1.5">
              {profile.weakSubjects.length ? profile.weakSubjects.map((id) => <span key={id} className="chip on">{SYLLABUS.find((s) => s.id === id)?.short}</span>) : <span className="t-muted text-sm">None selected</span>}
            </div>
          </Card>
          <Card>
            <div className="eyebrow mb-2">Strong subjects — scoring engines</div>
            <div className="flex flex-wrap gap-1.5">
              {profile.strongSubjects.length ? profile.strongSubjects.map((id) => <span key={id} className="chip on">{SYLLABUS.find((s) => s.id === id)?.short}</span>) : <span className="t-muted text-sm">None selected</span>}
            </div>
          </Card>
        </div>
      )}
    </motion.div>
  );
}
