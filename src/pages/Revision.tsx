import { motion } from "framer-motion";
import { Card, Empty, SectionTitle, pageAnim } from "../components/ui";
import { useStore } from "../lib/store";
import { allTopicsFlat, SR_INTERVALS, SUBJECT_LABELS } from "../lib/data";
import { addDays, clamp, isDue, todayISO } from "../lib/utils";

export default function Revision() {
  const topicState = useStore((s) => s.topicState);
  const errors = useStore((s) => s.errors);
  const vocab = useStore((s) => s.vocab);
  const reviseTopic = useStore((s) => s.reviseTopic);
  const reviseError = useStore((s) => s.reviseError);
  const reviseWord = useStore((s) => s.reviseWord);
  const today = todayISO();

  const dueTopics = allTopicsFlat()
    .map((t) => ({ t, st: topicState[t.id] }))
    .filter(({ st }) => {
      if (!st?.done || !st.completedOn) return false;
      const stage = clamp(st.revisions, 0, SR_INTERVALS.length - 1);
      const next = addDays(st.lastRevised ?? st.completedOn, SR_INTERVALS[stage]);
      return next <= today;
    });

  const dueErrors = errors.filter((e) => e.nextRevision <= today);
  const dueWords = vocab.filter((v) => v.learned && isDue(v.nextRevision));
  const totalDue = dueTopics.length + dueErrors.length + dueWords.length;

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <SectionTitle eyebrow="Spaced repetition" title="Revision Hub" right={<div className="badge">{totalDue} due today</div>} />

      <Card>
        <p className="t-muted text-sm">
          Everything here follows a spaced-repetition schedule — <strong>1 → 3 → 7 → 15 → 30 → 60 days</strong>. Revising an item pushes it to the next interval; forgetting a word resets it. Clear this queue daily and the syllabus stays fresh right up to exam day.
        </p>
      </Card>

      {totalDue === 0 ? (
        <Empty icon="🌟" title="Revision queue is clear" sub="No topics, errors or words are due today. Complete more topics and log mistakes to build your revision pipeline." />
      ) : (
        <>
          {dueTopics.length > 0 && (
            <Card>
              <div className="display mb-3 text-lg">📚 Topics ({dueTopics.length})</div>
              <div className="space-y-2">
                {dueTopics.map(({ t, st }) => (
                  <div key={t.id} className="flex items-center gap-3 rounded-xl p-2.5 text-sm" style={{ border: "1px solid var(--border)" }}>
                    <span className="badge">{SUBJECT_LABELS[t.subject]}</span>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium">{t.name}</div>
                      <div className="t-muted text-xs">{st?.revisions ?? 0} revisions · {t.unitName}</div>
                    </div>
                    <button className="btn px-3 py-1.5 text-xs" onClick={() => reviseTopic(t.id)}>Mark revised</button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {dueErrors.length > 0 && (
            <Card>
              <div className="display mb-3 text-lg">❌ Error notes ({dueErrors.length})</div>
              <div className="space-y-2">
                {dueErrors.map((e) => (
                  <div key={e.id} className="flex items-center gap-3 rounded-xl p-2.5 text-sm" style={{ border: "1px solid var(--border)" }}>
                    <span className="badge">{SUBJECT_LABELS[e.subject]}</span>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium">{e.question}</div>
                      {e.concept && <div className="t-muted text-xs">{e.concept}</div>}
                    </div>
                    <button className="btn px-3 py-1.5 text-xs" onClick={() => reviseError(e.id)}>Mark revised</button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {dueWords.length > 0 && (
            <Card>
              <div className="display mb-3 text-lg">🔤 Vocabulary ({dueWords.length})</div>
              <div className="space-y-2">
                {dueWords.map((w) => (
                  <div key={w.id} className="flex items-center gap-3 rounded-xl p-2.5 text-sm" style={{ border: "1px solid var(--border)" }}>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold">{w.word}</div>
                      <div className="t-muted text-xs">{w.meaning}</div>
                    </div>
                    <button className="btn btn-ghost px-3 py-1.5 text-xs" onClick={() => reviseWord(w.id, false)}>Forgot</button>
                    <button className="btn px-3 py-1.5 text-xs" onClick={() => reviseWord(w.id, true)}>Remembered</button>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    </motion.div>
  );
}
