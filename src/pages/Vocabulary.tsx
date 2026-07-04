import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, Empty, Field, Modal, SectionTitle, pageAnim } from "../components/ui";
import { useStore } from "../lib/store";
import { dayOfYear, isDue } from "../lib/utils";

export default function Vocabulary() {
  const vocab = useStore((s) => s.vocab);
  const addWord = useStore((s) => s.addWord);
  const markLearned = useStore((s) => s.markWordLearned);
  const reviseWord = useStore((s) => s.reviseWord);
  const [mode, setMode] = useState<"today" | "flashcards" | "all">("today");
  const [flipped, setFlipped] = useState(false);
  const [idx, setIdx] = useState(0);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ word: "", meaning: "", example: "", synonyms: "", antonyms: "" });

  // Deterministic daily 5 words by day-of-year.
  const todaysWords = useMemo(() => {
    if (vocab.length === 0) return [];
    const start = (dayOfYear() * 5) % vocab.length;
    return Array.from({ length: Math.min(5, vocab.length) }, (_, i) => vocab[(start + i) % vocab.length]);
  }, [vocab]);

  const dueWords = vocab.filter((v) => v.learned && isDue(v.nextRevision));
  const deck = dueWords.length ? dueWords : todaysWords;
  const card = deck[idx % Math.max(1, deck.length)];

  const next = () => { setFlipped(false); setIdx((i) => (i + 1) % Math.max(1, deck.length)); };

  const save = () => {
    if (!draft.word.trim()) return;
    addWord({
      word: draft.word.trim(),
      meaning: draft.meaning.trim(),
      example: draft.example.trim(),
      synonyms: draft.synonyms.split(",").map((s) => s.trim()).filter(Boolean),
      antonyms: draft.antonyms.split(",").map((s) => s.trim()).filter(Boolean),
    });
    setDraft({ word: "", meaning: "", example: "", synonyms: "", antonyms: "" });
    setOpen(false);
  };

  const learnedCount = vocab.filter((v) => v.learned).length;

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <SectionTitle
        eyebrow={`${learnedCount}/${vocab.length} words learned`}
        title="Vocabulary"
        right={
          <div className="flex gap-1.5">
            {(["today", "flashcards", "all"] as const).map((m) => (
              <button key={m} className={`chip ${mode === m ? "on" : ""}`} onClick={() => setMode(m)}>{m[0].toUpperCase() + m.slice(1)}</button>
            ))}
            <button className="btn btn-accent" onClick={() => setOpen(true)}>+ Word</button>
          </div>
        }
      />

      {mode === "today" && (
        <div className="space-y-2.5">
          <div className="eyebrow">Today's 5 words</div>
          {todaysWords.map((w) => (
            <Card key={w.id} hover>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="display text-lg">{w.word} {w.learned && <span className="text-sm">✅</span>}</div>
                  <div className="t-muted text-sm">{w.meaning}</div>
                  <div className="mt-1 text-sm italic">"{w.example}"</div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
                    {w.synonyms.map((s) => <span key={s} className="rounded-full px-2 py-0.5" style={{ background: "rgba(74,222,128,0.15)", color: "#4ADE80" }}>≈ {s}</span>)}
                    {w.antonyms.map((s) => <span key={s} className="rounded-full px-2 py-0.5" style={{ background: "rgba(248,113,113,0.15)", color: "#F87171" }}>≠ {s}</span>)}
                  </div>
                </div>
                {!w.learned && <button className="btn px-3 py-1.5 text-xs" onClick={() => markLearned(w.id)}>Learned</button>}
              </div>
            </Card>
          ))}
        </div>
      )}

      {mode === "flashcards" && card && (
        <div className="mx-auto max-w-md">
          <div className="mb-2 text-center text-xs t-muted">{dueWords.length ? `${dueWords.length} due for revision` : "Today's set"} · {idx + 1}/{deck.length}</div>
          <div className="relative h-64 cursor-pointer" style={{ perspective: 1000 }} onClick={() => setFlipped((f) => !f)}>
            <AnimatePresence mode="wait">
              <motion.div
                key={flipped ? "back" : "front"}
                initial={{ rotateY: 90, opacity: 0 }}
                animate={{ rotateY: 0, opacity: 1 }}
                exit={{ rotateY: -90, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="glass card-pad absolute inset-0 flex flex-col items-center justify-center text-center"
              >
                {!flipped ? (
                  <>
                    <div className="display text-3xl">{card.word}</div>
                    <div className="t-muted mt-3 text-xs">Tap to reveal meaning</div>
                  </>
                ) : (
                  <>
                    <div className="text-sm font-semibold">{card.meaning}</div>
                    <div className="mt-2 text-sm italic">"{card.example}"</div>
                    <div className="mt-2 flex flex-wrap justify-center gap-1.5 text-xs">
                      {card.synonyms.map((s) => <span key={s} className="rounded-full px-2 py-0.5" style={{ background: "rgba(74,222,128,0.15)", color: "#4ADE80" }}>≈ {s}</span>)}
                      {card.antonyms.map((s) => <span key={s} className="rounded-full px-2 py-0.5" style={{ background: "rgba(248,113,113,0.15)", color: "#F87171" }}>≠ {s}</span>)}
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-4 flex justify-center gap-2">
            <button className="btn" onClick={() => { reviseWord(card.id, false); next(); }}>😕 Forgot</button>
            <button className="btn" onClick={next}>Skip →</button>
            <button className="btn btn-accent" onClick={() => { card.learned ? reviseWord(card.id, true) : markLearned(card.id); next(); }}>😃 Got it</button>
          </div>
        </div>
      )}

      {mode === "all" && (
        vocab.length === 0 ? <Empty icon="🔤" title="No words yet" sub="Add your first vocabulary word." /> : (
          <div className="grid gap-2 sm:grid-cols-2">
            {vocab.map((w) => (
              <Card key={w.id} className="text-sm">
                <div className="flex items-center justify-between">
                  <span className="display text-base">{w.word}</span>
                  {w.learned ? <span className="badge">learned</span> : <button className="btn px-2.5 py-1 text-xs" onClick={() => markLearned(w.id)}>Learn</button>}
                </div>
                <div className="t-muted">{w.meaning}</div>
              </Card>
            ))}
          </div>
        )
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add a word">
        <div className="space-y-3">
          <Field label="Word"><input className="input" value={draft.word} onChange={(e) => setDraft({ ...draft, word: e.target.value })} /></Field>
          <Field label="Meaning"><input className="input" value={draft.meaning} onChange={(e) => setDraft({ ...draft, meaning: e.target.value })} /></Field>
          <Field label="Example sentence"><input className="input" value={draft.example} onChange={(e) => setDraft({ ...draft, example: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Synonyms (comma-sep)"><input className="input" value={draft.synonyms} onChange={(e) => setDraft({ ...draft, synonyms: e.target.value })} /></Field>
            <Field label="Antonyms (comma-sep)"><input className="input" value={draft.antonyms} onChange={(e) => setDraft({ ...draft, antonyms: e.target.value })} /></Field>
          </div>
          <button className="btn btn-accent w-full" onClick={save}>Add word</button>
        </div>
      </Modal>
    </motion.div>
  );
}
