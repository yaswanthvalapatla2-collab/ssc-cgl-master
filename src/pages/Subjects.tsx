import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Card, SectionTitle, pageAnim } from "../components/ui";
import { SYLLABUS } from "../lib/data";
import { subjectCompletion, useStore } from "../lib/store";

export default function Subjects() {
  const topicState = useStore((s) => s.topicState);

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <SectionTitle eyebrow="Syllabus" title="Subjects" />
      <div className="grid gap-4 sm:grid-cols-2">
        {SYLLABUS.map((s) => {
          const c = subjectCompletion(topicState, s.id);
          const totalTopics = s.units.reduce((a, u) => a + u.topics.length, 0);
          return (
            <Link key={s.id} to={`/subjects/${s.id}`}>
              <Card hover className="h-full">
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <div className="display text-xl">{s.name}</div>
                    <div className="t-muted text-sm">{s.units.length} units · {totalTopics} topics</div>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-bold" style={{ background: `${s.color}22`, color: s.color }}>
                    {c.pct}%
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full" style={{ background: "var(--border)" }}>
                  <div className="h-full rounded-full transition-all" style={{ width: `${c.pct}%`, background: s.color }} />
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {s.units.map((u) => (
                    <span key={u.id} className="rounded-full px-2 py-0.5 text-[11px]" style={{ background: "var(--border)", color: "var(--muted)" }}>{u.name}</span>
                  ))}
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </motion.div>
  );
}
