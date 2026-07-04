import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useParams } from "react-router-dom";
import { Card, SectionTitle, pageAnim } from "../components/ui";
import { subjectById } from "../lib/data";
import { subjectCompletion, useStore } from "../lib/store";
import type { TopicState } from "../lib/types";

const emptyState: TopicState = { done: false, actualHours: 0, revisions: 0, weak: false, favorite: false, bookmarked: false };

export default function SubjectDetail() {
  const { id } = useParams();
  const subject = subjectById(id ?? "");
  const topicState = useStore((s) => s.topicState);
  const toggleDone = useStore((s) => s.toggleTopicDone);
  const addHours = useStore((s) => s.addTopicHours);
  const revise = useStore((s) => s.reviseTopic);
  const toggleFlag = useStore((s) => s.toggleTopicFlag);
  const [open, setOpen] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "done" | "weak">("all");

  const c = subjectCompletion(topicState, subject.id);

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <div className="flex items-center gap-2 text-sm">
        <Link to="/subjects" className="t-muted hover:underline">Subjects</Link>
        <span className="t-muted">/</span>
        <span>{subject.name}</span>
      </div>
      <SectionTitle
        eyebrow={`${c.done}/${c.total} topics · ${c.pct}% complete`}
        title={subject.name}
        right={
          <div className="flex gap-1.5">
            {(["all", "pending", "done", "weak"] as const).map((f) => (
              <button key={f} className={`chip ${filter === f ? "on" : ""}`} onClick={() => setFilter(f)}>{f[0].toUpperCase() + f.slice(1)}</button>
            ))}
          </div>
        }
      />

      <div className="h-2 w-full overflow-hidden rounded-full" style={{ background: "var(--border)" }}>
        <div className="h-full rounded-full" style={{ width: `${c.pct}%`, background: subject.color }} />
      </div>

      {subject.units.map((unit) => {
        const topics = unit.topics.filter((t) => {
          const st = topicState[t.id] ?? emptyState;
          if (filter === "pending") return !st.done;
          if (filter === "done") return st.done;
          if (filter === "weak") return st.weak;
          return true;
        });
        if (!topics.length) return null;
        return (
          <Card key={unit.id}>
            <div className="mb-3 flex items-center gap-2">
              <div className="h-2.5 w-2.5 rounded-full" style={{ background: subject.color }} />
              <div className="display text-lg">{unit.name}</div>
            </div>
            <div className="space-y-2">
              {topics.map((t) => {
                const st = topicState[t.id] ?? emptyState;
                const expanded = open === t.id;
                return (
                  <div key={t.id} className="rounded-xl p-2.5 transition-colors" style={{ background: expanded ? "var(--accent-soft)" : "transparent", border: "1px solid var(--border)" }}>
                    <div className="flex items-center gap-3">
                      <input type="checkbox" className="check" checked={st.done} onChange={() => toggleDone(t.id)} />
                      <button className="min-w-0 flex-1 text-left" onClick={() => setOpen(expanded ? null : t.id)}>
                        <div className={`font-medium ${st.done ? "line-through opacity-60" : ""}`}>{t.name}</div>
                        <div className="t-muted text-xs">
                          ~{t.estHours}h est · {st.actualHours}h done · {st.revisions} revision{st.revisions === 1 ? "" : "s"}
                        </div>
                      </button>
                      <div className="flex items-center gap-1">
                        {st.weak && <span title="Weak">🔴</span>}
                        {st.favorite && <span title="Favorite">⭐</span>}
                        {st.bookmarked && <span title="Bookmarked">🔖</span>}
                      </div>
                    </div>
                    {expanded && (
                      <div className="mt-3 space-y-3 pl-8">
                        <div>
                          <div className="eyebrow mb-1.5">Subtopics</div>
                          <div className="flex flex-wrap gap-1.5">
                            {t.subtopics.map((sub) => (
                              <span key={sub} className="rounded-full px-2.5 py-1 text-xs" style={{ background: "var(--border)" }}>{sub}</span>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button className="btn px-3 py-1.5 text-xs" onClick={() => addHours(t.id, 0.5)}>+30m studied</button>
                          <button className="btn px-3 py-1.5 text-xs" onClick={() => addHours(t.id, 1)}>+1h studied</button>
                          <button className="btn px-3 py-1.5 text-xs" onClick={() => revise(t.id)}>🔁 Revised</button>
                          <button className={`chip ${st.weak ? "on" : ""}`} onClick={() => toggleFlag(t.id, "weak")}>Weak</button>
                          <button className={`chip ${st.favorite ? "on" : ""}`} onClick={() => toggleFlag(t.id, "favorite")}>⭐ Favorite</button>
                          <button className={`chip ${st.bookmarked ? "on" : ""}`} onClick={() => toggleFlag(t.id, "bookmarked")}>🔖 Bookmark</button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        );
      })}
    </motion.div>
  );
}
