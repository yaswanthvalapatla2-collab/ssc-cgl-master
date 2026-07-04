import { useState } from "react";
import { motion } from "framer-motion";
import { Card, Empty, Field, Modal, SectionTitle, pageAnim } from "../components/ui";
import { useStore } from "../lib/store";
import { SYLLABUS, SUBJECT_LABELS, SR_INTERVALS } from "../lib/data";
import { fmtDate, todayISO } from "../lib/utils";
import type { SubjectId } from "../lib/types";

export default function Errors() {
  const errors = useStore((s) => s.errors);
  const addError = useStore((s) => s.addError);
  const reviseError = useStore((s) => s.reviseError);
  const deleteError = useStore((s) => s.deleteError);
  const [open, setOpen] = useState(false);
  const [showDueOnly, setShowDueOnly] = useState(false);
  const [draft, setDraft] = useState({ question: "", subject: "quant" as SubjectId, reason: "", concept: "", source: "manual" as const });

  const today = todayISO();
  const dueCount = errors.filter((e) => e.nextRevision <= today).length;
  const list = showDueOnly ? errors.filter((e) => e.nextRevision <= today) : errors;

  const save = () => {
    if (!draft.question.trim()) return;
    addError(draft);
    setDraft({ question: "", subject: draft.subject, reason: "", concept: "", source: "manual" });
    setOpen(false);
  };

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <SectionTitle
        eyebrow="Learn from every mistake"
        title="Error Notebook"
        right={
          <div className="flex gap-1.5">
            <button className={`chip ${showDueOnly ? "on" : ""}`} onClick={() => setShowDueOnly((v) => !v)}>Due today {dueCount > 0 && `(${dueCount})`}</button>
            <button className="btn btn-accent" onClick={() => setOpen(true)}>+ Add error</button>
          </div>
        }
      />

      {errors.length === 0 ? (
        <Empty icon="❌" title="No errors logged yet" sub="Every mistake you record here is scheduled for spaced revision at 1, 3, 7, 15, 30 and 60-day intervals — so you never repeat it in the real exam." />
      ) : list.length === 0 ? (
        <Empty icon="✅" title="Nothing due today" sub="You're all caught up on error revision. Come back when the next batch is due." />
      ) : (
        <div className="space-y-2.5">
          {list.map((e) => {
            const due = e.nextRevision <= today;
            return (
              <Card key={e.id} className={due ? "ring-1" : ""} {...(due ? { style: { borderColor: "var(--accent)" } } : {})}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <span className="badge">{SUBJECT_LABELS[e.subject]}</span>
                      <span className="t-muted text-xs">Stage {e.stage + 1}/{SR_INTERVALS.length}</span>
                      {due && <span className="badge" style={{ background: "var(--accent)", color: "#131313" }}>Due</span>}
                    </div>
                    <div className="font-semibold">{e.question}</div>
                    {e.reason && <div className="t-muted mt-1 text-sm"><strong>Why wrong:</strong> {e.reason}</div>}
                    {e.concept && <div className="mt-0.5 text-sm t-accent"><strong>Concept:</strong> {e.concept}</div>}
                    <div className="t-muted mt-1 text-xs">Next revision: {fmtDate(e.nextRevision)}</div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <button className="btn px-3 py-1.5 text-xs" onClick={() => reviseError(e.id)}>🔁 Revised</button>
                    <button className="btn btn-ghost px-3 py-1.5 text-xs" onClick={() => deleteError(e.id)}>🗑️</button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add an error" wide>
        <div className="space-y-3">
          <Field label="Subject">
            <select className="input" value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value as SubjectId })}>
              {SYLLABUS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </Field>
          <Field label="Question / what tripped you up"><textarea className="input min-h-[70px]" value={draft.question} onChange={(e) => setDraft({ ...draft, question: e.target.value })} placeholder="Describe the question or mistake" /></Field>
          <Field label="Why did you get it wrong?"><input className="input" value={draft.reason} onChange={(e) => setDraft({ ...draft, reason: e.target.value })} placeholder="e.g. Misread 'not', silly calculation, forgot formula" /></Field>
          <Field label="Correct concept / takeaway"><input className="input" value={draft.concept} onChange={(e) => setDraft({ ...draft, concept: e.target.value })} placeholder="The rule or shortcut to remember" /></Field>
          <button className="btn btn-accent w-full" onClick={save}>Add & schedule revision</button>
        </div>
      </Modal>
    </motion.div>
  );
}
