import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Card, Empty, Field, Modal, SectionTitle, pageAnim } from "../components/ui";
import { useStore } from "../lib/store";
import { fmtDate, todayISO } from "../lib/utils";

const CATEGORIES = ["National", "International", "Economy", "Sports", "Science & Tech", "Awards", "Schemes", "Appointments", "Summits"];

export default function CurrentAffairs() {
  const notes = useStore((s) => s.currentAffairs);
  const addCA = useStore((s) => s.addCA);
  const updateCA = useStore((s) => s.updateCA);
  const deleteCA = useStore((s) => s.deleteCA);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"all" | "important" | "bookmarked">("all");
  const [draft, setDraft] = useState({ date: todayISO(), title: "", content: "", category: "National", bookmarked: false, important: false });

  const filtered = useMemo(
    () =>
      notes.filter((n) => {
        if (tab === "important" && !n.important) return false;
        if (tab === "bookmarked" && !n.bookmarked) return false;
        if (query && !`${n.title} ${n.content} ${n.category}`.toLowerCase().includes(query.toLowerCase())) return false;
        return true;
      }),
    [notes, tab, query]
  );

  const grouped = useMemo(() => {
    const g: Record<string, typeof filtered> = {};
    for (const n of filtered) (g[n.date] ??= []).push(n);
    return Object.entries(g).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const save = () => {
    if (!draft.title.trim()) return;
    addCA(draft);
    setDraft({ ...draft, title: "", content: "", important: false, bookmarked: false });
    setOpen(false);
  };

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <SectionTitle eyebrow="Stay updated daily" title="Current Affairs" right={<button className="btn btn-accent" onClick={() => setOpen(true)}>+ Add note</button>} />

      <div className="flex flex-wrap items-center gap-2">
        <input className="input max-w-xs" placeholder="🔍 Search current affairs…" value={query} onChange={(e) => setQuery(e.target.value)} />
        {(["all", "important", "bookmarked"] as const).map((t) => (
          <button key={t} className={`chip ${tab === t ? "on" : ""}`} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>
        ))}
      </div>

      {grouped.length === 0 ? (
        <Empty icon="🌏" title="No current affairs yet" sub="Jot down daily headlines, schemes, appointments and summits. Mark the exam-critical ones as important and revise them before the test." />
      ) : (
        <div className="space-y-5">
          {grouped.map(([date, items]) => (
            <div key={date}>
              <div className="eyebrow mb-2">{fmtDate(date, { weekday: "long", day: "numeric", month: "long" })}</div>
              <div className="space-y-2">
                {items.map((n) => (
                  <Card key={n.id} hover>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-center gap-2">
                          <span className="badge">{n.category}</span>
                          {n.important && <span title="Important">⭐</span>}
                        </div>
                        <div className="font-semibold">{n.title}</div>
                        {n.content && <div className="t-muted mt-0.5 text-sm">{n.content}</div>}
                      </div>
                      <div className="flex flex-col gap-1">
                        <button className="text-sm opacity-70 hover:opacity-100" onClick={() => updateCA(n.id, { important: !n.important })}>{n.important ? "⭐" : "☆"}</button>
                        <button className="text-sm opacity-70 hover:opacity-100" onClick={() => updateCA(n.id, { bookmarked: !n.bookmarked })}>{n.bookmarked ? "🔖" : "📑"}</button>
                        <button className="text-sm opacity-70 hover:opacity-100" onClick={() => deleteCA(n.id)}>🗑️</button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add current affair" wide>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date"><input type="date" className="input" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></Field>
            <Field label="Category">
              <select className="input" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Headline"><input className="input" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="e.g. India assumes G20 presidency" /></Field>
          <Field label="Key facts"><textarea className="input min-h-[80px]" value={draft.content} onChange={(e) => setDraft({ ...draft, content: e.target.value })} placeholder="Who, what, when, why it matters for the exam" /></Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="check" checked={draft.important} onChange={(e) => setDraft({ ...draft, important: e.target.checked })} /> Mark as exam-important</label>
          <button className="btn btn-accent w-full" onClick={save}>Add</button>
        </div>
      </Modal>
    </motion.div>
  );
}
