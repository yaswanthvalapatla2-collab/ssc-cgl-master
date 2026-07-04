import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Card, Empty, Field, Modal, SectionTitle, pageAnim } from "../components/ui";
import { useStore } from "../lib/store";
import { SYLLABUS, SUBJECT_LABELS } from "../lib/data";
import type { PYQ, SubjectId } from "../lib/types";

export default function PYQs() {
  const pyqs = useStore((s) => s.pyqs);
  const addPYQ = useStore((s) => s.addPYQ);
  const updatePYQ = useStore((s) => s.updatePYQ);
  const deletePYQ = useStore((s) => s.deletePYQ);
  const [open, setOpen] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | "all">("all");
  const [statusFilter, setStatusFilter] = useState<PYQ["status"] | "all" | "bookmarked">("all");

  const [draft, setDraft] = useState<Omit<PYQ, "id">>({
    subject: "quant", chapter: "", year: "2023", difficulty: "moderate",
    status: "unsolved", revisions: 0, bookmarked: false, favorite: false, note: "",
  });

  const filtered = useMemo(
    () =>
      pyqs.filter((p) => {
        if (subjectFilter !== "all" && p.subject !== subjectFilter) return false;
        if (statusFilter === "bookmarked") return p.bookmarked;
        if (statusFilter !== "all" && p.status !== statusFilter) return false;
        return true;
      }),
    [pyqs, subjectFilter, statusFilter]
  );

  const stats = {
    total: pyqs.length,
    solved: pyqs.filter((p) => p.status === "solved").length,
    wrong: pyqs.filter((p) => p.status === "wrong").length,
    bookmarked: pyqs.filter((p) => p.bookmarked).length,
  };

  const save = () => {
    if (!draft.chapter.trim()) return;
    addPYQ(draft);
    setDraft({ ...draft, chapter: "", note: "" });
    setOpen(false);
  };

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <SectionTitle eyebrow="Previous year questions" title="PYQs" right={<button className="btn btn-accent" onClick={() => setOpen(true)}>+ Add PYQ set</button>} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card><div className="eyebrow">Total</div><div className="display text-2xl">{stats.total}</div></Card>
        <Card><div className="eyebrow">Solved</div><div className="display text-2xl" style={{ color: "#4ADE80" }}>{stats.solved}</div></Card>
        <Card><div className="eyebrow">Wrong</div><div className="display text-2xl text-rose-400">{stats.wrong}</div></Card>
        <Card><div className="eyebrow">Bookmarked</div><div className="display text-2xl t-accent">{stats.bookmarked}</div></Card>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button className={`chip ${subjectFilter === "all" ? "on" : ""}`} onClick={() => setSubjectFilter("all")}>All subjects</button>
        {SYLLABUS.map((s) => (
          <button key={s.id} className={`chip ${subjectFilter === s.id ? "on" : ""}`} onClick={() => setSubjectFilter(s.id)}>{s.short}</button>
        ))}
        <span className="mx-1 w-px" style={{ background: "var(--border)" }} />
        {(["all", "unsolved", "solved", "wrong", "bookmarked"] as const).map((f) => (
          <button key={f} className={`chip ${statusFilter === f ? "on" : ""}`} onClick={() => setStatusFilter(f)}>{f[0].toUpperCase() + f.slice(1)}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Empty icon="📜" title="No PYQ sets here" sub="Track chapters of previous-year questions you've attempted, with status, revisions and bookmarks." />
      ) : (
        <div className="space-y-2">
          {filtered.map((p) => (
            <Card key={p.id} hover>
              <div className="flex flex-wrap items-center gap-3">
                <span className="badge">{SUBJECT_LABELS[p.subject]}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{p.chapter}</div>
                  <div className="t-muted text-xs">{p.year} · {p.difficulty} · {p.revisions} revision{p.revisions === 1 ? "" : "s"}{p.note ? ` · ${p.note}` : ""}</div>
                </div>
                <select className="input w-auto py-1.5 text-xs" value={p.status} onChange={(e) => updatePYQ(p.id, { status: e.target.value as PYQ["status"] })}>
                  <option value="unsolved">Unsolved</option><option value="solved">Solved</option><option value="wrong">Wrong</option>
                </select>
                <button className="btn btn-ghost px-2.5 py-1.5" title="Revise" onClick={() => updatePYQ(p.id, { revisions: p.revisions + 1 })}>🔁</button>
                <button className="btn btn-ghost px-2.5 py-1.5" onClick={() => updatePYQ(p.id, { bookmarked: !p.bookmarked })}>{p.bookmarked ? "🔖" : "📑"}</button>
                <button className="btn btn-ghost px-2.5 py-1.5" onClick={() => updatePYQ(p.id, { favorite: !p.favorite })}>{p.favorite ? "⭐" : "☆"}</button>
                <button className="btn btn-ghost px-2.5 py-1.5" onClick={() => deletePYQ(p.id)}>🗑️</button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add PYQ set">
        <div className="space-y-3">
          <Field label="Subject">
            <select className="input" value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value as SubjectId })}>
              {SYLLABUS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </Field>
          <Field label="Chapter / topic"><input className="input" value={draft.chapter} onChange={(e) => setDraft({ ...draft, chapter: e.target.value })} placeholder="e.g. Percentage — SSC CGL 2022 Tier I" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Year"><input className="input" value={draft.year} onChange={(e) => setDraft({ ...draft, year: e.target.value })} /></Field>
            <Field label="Difficulty">
              <select className="input" value={draft.difficulty} onChange={(e) => setDraft({ ...draft, difficulty: e.target.value as PYQ["difficulty"] })}>
                <option value="easy">Easy</option><option value="moderate">Moderate</option><option value="hard">Hard</option>
              </select>
            </Field>
          </div>
          <Field label="Note (optional)"><input className="input" value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} placeholder="e.g. revisit Q17 concept" /></Field>
          <button className="btn btn-accent w-full" onClick={save}>Add</button>
        </div>
      </Modal>
    </motion.div>
  );
}
