import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "../lib/store";
import { SYLLABUS } from "../lib/data";
import { addDays, daysBetween, todayISO } from "../lib/utils";
import { Field } from "../components/ui";
import type { Profile, SubjectId } from "../lib/types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function Onboarding() {
  const completeOnboarding = useStore((s) => s.completeOnboarding);
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [examName, setExamName] = useState("SSC CGL 2027");
  const [examDate, setExamDate] = useState(addDays(todayISO(), 365));
  const [startDate, setStartDate] = useState(todayISO());
  const [dailyTargetHours, setDaily] = useState(6);
  const [preferredTime, setPreferred] = useState<Profile["preferredTime"]>("morning");
  const [weak, setWeak] = useState<SubjectId[]>([]);
  const [strong, setStrong] = useState<SubjectId[]>([]);
  const [daysOff, setDaysOff] = useState<number[]>([]);

  const totalDays = Math.max(0, daysBetween(startDate, examDate));

  const toggle = <T,>(arr: T[], v: T, set: (x: T[]) => void) =>
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const steps = [
    {
      title: "Welcome, future officer",
      sub: "Let's set up your 365-day journey. First, what should we call you?",
      valid: name.trim().length > 0,
      body: (
        <div className="space-y-4">
          <Field label="Your name">
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Yaswanth" autoFocus />
          </Field>
          <Field label="Which exam are you preparing for?">
            <input className="input" value={examName} onChange={(e) => setExamName(e.target.value)} placeholder="SSC CGL 2027" />
          </Field>
        </div>
      ),
    },
    {
      title: "Mark your dates",
      sub: "Your countdown, planner and heatmap are built from these.",
      valid: totalDays > 0,
      body: (
        <div className="space-y-4">
          <Field label="Study start date">
            <input type="date" className="input" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </Field>
          <Field label="Exam date (approx. is fine)">
            <input type="date" className="input" value={examDate} min={startDate} onChange={(e) => setExamDate(e.target.value)} />
          </Field>
          <div className="glass card-pad text-sm">
            {totalDays > 0 ? (
              <>
                That's a <span className="t-accent display">{totalDays}-day</span> journey. We'll pace the full syllabus across it and adapt automatically when life happens.
              </>
            ) : (
              <span className="text-rose-400">Exam date must be after your start date.</span>
            )}
          </div>
        </div>
      ),
    },
    {
      title: "Set your daily rhythm",
      sub: "How many focused hours can you commit on a study day?",
      valid: true,
      body: (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-2">
            {[4, 6, 8].map((h) => (
              <button
                key={h}
                onClick={() => setDaily(h)}
                className={`glass card-pad text-center transition-all ${dailyTargetHours === h ? "ring-2" : ""}`}
                style={dailyTargetHours === h ? { borderColor: "var(--accent)", boxShadow: "0 0 0 2px var(--accent-soft)" } : {}}
              >
                <div className="display text-2xl">{h}h</div>
                <div className="t-muted text-xs">{h === 4 ? "Steady" : h === 6 ? "Serious" : "All-in"}</div>
              </button>
            ))}
          </div>
          <Field label="Custom target (hours)">
            <input type="range" min={2} max={14} value={dailyTargetHours} onChange={(e) => setDaily(+e.target.value)} />
            <div className="t-muted mt-1 text-xs">{dailyTargetHours} hours/day</div>
          </Field>
          <Field label="When do you focus best?">
            <div className="flex gap-2">
              {(["morning", "afternoon", "night"] as const).map((p) => (
                <button key={p} className={`chip flex-1 justify-center ${preferredTime === p ? "on" : ""}`} onClick={() => setPreferred(p)}>
                  {p === "morning" ? "🌅 Morning" : p === "afternoon" ? "☀️ Afternoon" : "🌙 Night"}
                </button>
              ))}
            </div>
          </Field>
        </div>
      ),
    },
    {
      title: "Know your battlefield",
      sub: "Pick your weak and strong subjects. Weak ones get more time and earlier slots.",
      valid: true,
      body: (
        <div className="space-y-4">
          <div>
            <div className="eyebrow mb-2">Weak subjects — need extra attention</div>
            <div className="flex flex-wrap gap-2">
              {SYLLABUS.map((s) => (
                <button
                  key={s.id}
                  className={`chip ${weak.includes(s.id) ? "on" : ""}`}
                  onClick={() => {
                    toggle(weak, s.id, setWeak);
                    if (strong.includes(s.id)) setStrong(strong.filter((x) => x !== s.id));
                  }}
                >
                  {s.short}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="eyebrow mb-2">Strong subjects — your scoring engines</div>
            <div className="flex flex-wrap gap-2">
              {SYLLABUS.map((s) => (
                <button
                  key={s.id}
                  className={`chip ${strong.includes(s.id) ? "on" : ""}`}
                  onClick={() => {
                    toggle(strong, s.id, setStrong);
                    if (weak.includes(s.id)) setWeak(weak.filter((x) => x !== s.id));
                  }}
                >
                  {s.short}
                </button>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Protect your rest",
      sub: "Choose weekly days off. These stay neutral — they never break your streak.",
      valid: true,
      body: (
        <div className="flex flex-wrap gap-2">
          {WEEKDAYS.map((d, i) => (
            <button key={d} className={`chip ${daysOff.includes(i) ? "on" : ""}`} onClick={() => toggle(daysOff, i, setDaysOff)}>
              {d}
            </button>
          ))}
        </div>
      ),
    },
  ];

  const cur = steps[step];
  const last = step === steps.length - 1;

  const finish = () => {
    completeOnboarding({
      name: name.trim(),
      examName: examName.trim() || "SSC CGL",
      examDate,
      startDate,
      dailyTargetHours,
      weakSubjects: weak,
      strongSubjects: strong,
      preferredTime,
      daysOff,
    });
  };

  return (
    <div className="dark flex min-h-screen items-center justify-center p-4" style={{ background: "var(--bg)" }}>
      <div className="w-full max-w-lg">
        <div className="mb-6 flex items-center justify-center gap-3">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="h-11 w-11 rounded-2xl" />
          <div className="display text-2xl">SSC CGL MASTER</div>
        </div>

        <div className="glass card-pad">
          <div className="mb-5 flex gap-1.5">
            {steps.map((_, i) => (
              <div key={i} className="h-1.5 flex-1 rounded-full transition-colors" style={{ background: i <= step ? "var(--accent)" : "var(--border)" }} />
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
            >
              <div className="eyebrow mb-1">Step {step + 1} of {steps.length}</div>
              <h1 className="display mb-1.5 text-2xl">{cur.title}</h1>
              <p className="t-muted mb-5 text-sm">{cur.sub}</p>
              {cur.body}
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex items-center justify-between gap-3">
            <button className="btn btn-ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} style={{ opacity: step === 0 ? 0.4 : 1 }}>
              Back
            </button>
            {last ? (
              <button className="btn btn-accent" onClick={finish} disabled={!cur.valid}>
                Start my journey →
              </button>
            ) : (
              <button className="btn btn-accent" onClick={() => cur.valid && setStep((s) => s + 1)} disabled={!cur.valid}>
                Continue
              </button>
            )}
          </div>
        </div>
        <p className="t-muted mt-4 text-center text-xs">Everything is stored offline on your device. No account needed.</p>
      </div>
    </div>
  );
}
