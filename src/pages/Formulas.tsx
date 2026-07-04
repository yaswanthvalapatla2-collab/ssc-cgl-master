import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Card, Empty, Field, Modal, SectionTitle, pageAnim } from "../components/ui";
import { useStore } from "../lib/store";
import { SYLLABUS, SUBJECT_LABELS } from "../lib/data";
import type { SubjectId } from "../lib/types";

export default function Formulas() {
  const formulas = useStore((s) => s.formulas);
  const addFormula = useStore((s) => s.addFormula);
  const toggleBookmark = useStore((s) => s.toggleFormulaBookmark);
  const deleteFormula = useStore((s) => s.deleteFormula);
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState<SubjectId | "all" | "bookmarked">("all");
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ subject: "quant" as SubjectId, chapter: "", title: "", body: "" });

  const filtered = useMemo(
    () =>
      formulas.filter((f) => {
        if (subject === "bookmarked") { if (!f.bookmarked) return false; }
        else if (subject !== "all" && f.subject !== subject) return false;
        if (query && !`${f.title} ${f.body} ${f.chapter}`.toLowerCase().includes(query.toLowerCase())) return false;
        return true;
      }),
    [formulas, subject, query]
  );

  const save = () => {
    if (!draft.title.trim() || !draft.body.trim()) return;
    addFormula(draft);
    setDraft({ ...draft, chapter: "", title: "", body: "" });
    setOpen(false);
  };

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <SectionTitle eyebrow="Quick reference" title="Formula Book" right={<button className="btn btn-accent" onClick={() => setOpen(true)}>+ Add</button>} />

      <div className="flex flex-wrap items-center gap-2">
        <input className="input max-w-xs" placeholder="🔍 Search formulas, shortcuts, rules…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className={`chip ${subject === "all" ? "on" : ""}`} onClick={() => setSubject("all")}>All</button>
        {SYLLABUS.map((s) => (
          <button key={s.id} className={`chip ${subject === s.id ? "on" : ""}`} onClick={() => setSubject(s.id)}>{s.short}</button>
        ))}
        <button className={`chip ${subject === "bookmarked" ? "on" : ""}`} onClick={() => setSubject("bookmarked")}>🔖 Saved</button>
      </div>

      {filtered.length === 0 ? (
        <Empty icon="🧮" title="Nothing found" sub="Try a different search, or add your own formula, shortcut or rule." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((f) => (
            <Card key={f.id} hover>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="badge">{SUBJECT_LABELS[f.subject]}</span>
                    <span className="t-muted text-xs">{f.chapter}</span>
                  </div>
                  <div className="display text-base">{f.title}</div>
                </div>
                <div className="flex gap-1">
                  <button className="text-sm opacity-70 hover:opacity-100" onClick={() => toggleBookmark(f.id)}>{f.bookmarked ? "🔖" : "📑"}</button>
                  {f.custom && <button className="text-sm opacity-70 hover:opacity-100" onClick={() => deleteFormula(f.id)}>🗑️</button>}
                </div>
              </div>
              <div className="mt-2 rounded-lg p-2.5 font-mono text-[13px] leading-relaxed" style={{ background: "var(--border)" }}>{f.body}</div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add a formula / shortcut" wide>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Subject">
              <select className="input" value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value as SubjectId })}>
                {SYLLABUS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
            <Field label="Chapter"><input className="input" value={draft.chapter} onChange={(e) => setDraft({ ...draft, chapter: e.target.value })} placeholder="e.g. Time & Work" /></Field>
          </div>
          <Field label="Title"><input className="input" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="e.g. Efficiency method" /></Field>
          <Field label="Formula / rule"><textarea className="input min-h-[90px] font-mono text-sm" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} placeholder="Write the formula, shortcut or rule" /></Field>
          <button className="btn btn-accent w-full" onClick={save}>Add</button>
        </div>
      </Modal>
    </motion.div>
  );
}
