import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  DEFAULT_HABITS,
  FORMULA_SEED,
  SR_INTERVALS,
  VOCAB_SEED,
  allTopicsFlat,
} from "./data";
import { addDays, clamp, nextRevisionDate, planForDate, todayISO, uid } from "./utils";
import type {
  CANote,
  DayLog,
  ErrorNote,
  Formula,
  Habit,
  HabitLog,
  JournalEntry,
  MockTest,
  Profile,
  PYQ,
  StudyNote,
  SubjectId,
  Task,
  TopicState,
  VocabWord,
} from "./types";

export type Accent = "amber" | "green" | "violet" | "sky" | "rose";

export interface AppState {
  onboarded: boolean;
  profile: Profile;
  theme: "dark" | "light";
  accent: Accent;
  notificationsOn: boolean;

  topicState: Record<string, TopicState>;
  studyLogs: Record<string, DayLog>;
  tasks: Record<string, Task[]>;
  habits: Habit[];
  habitLog: HabitLog;
  freezeDays: string[];
  mocks: MockTest[];
  pyqs: PYQ[];
  errors: ErrorNote[];
  currentAffairs: CANote[];
  vocab: VocabWord[];
  formulas: Formula[];
  journal: Record<string, JournalEntry>;
  notes: StudyNote[];
  unlockedAchievements: Record<string, string>; // id -> date unlocked

  // actions
  completeOnboarding: (p: Profile) => void;
  setTheme: (t: "dark" | "light") => void;
  setAccent: (a: Accent) => void;
  setNotifications: (on: boolean) => void;
  updateProfile: (p: Partial<Profile>) => void;

  toggleTopicDone: (id: string) => void;
  addTopicHours: (id: string, hours: number) => void;
  reviseTopic: (id: string) => void;
  toggleTopicFlag: (id: string, flag: "weak" | "favorite" | "bookmarked") => void;

  logStudy: (minutes: number, opts?: { pomodoro?: boolean }) => void;
  ensureTasks: (date: string) => void;
  toggleTask: (date: string, id: string) => void;

  toggleHabit: (date: string, habitId: string) => void;
  bumpCount: (date: string, habitId: string, delta: number) => void;

  useFreezeDay: (date: string) => boolean;

  addMock: (m: Omit<MockTest, "id">) => void;
  deleteMock: (id: string) => void;

  addPYQ: (p: Omit<PYQ, "id">) => void;
  updatePYQ: (id: string, patch: Partial<PYQ>) => void;
  deletePYQ: (id: string) => void;

  addError: (e: Omit<ErrorNote, "id" | "stage" | "nextRevision" | "createdAt">) => void;
  reviseError: (id: string) => void;
  deleteError: (id: string) => void;

  addCA: (n: Omit<CANote, "id">) => void;
  updateCA: (id: string, patch: Partial<CANote>) => void;
  deleteCA: (id: string) => void;

  addWord: (w: Omit<VocabWord, "id" | "learned" | "stage">) => void;
  markWordLearned: (id: string) => void;
  reviseWord: (id: string, remembered: boolean) => void;

  addFormula: (f: Omit<Formula, "id" | "bookmarked">) => void;
  toggleFormulaBookmark: (id: string) => void;
  deleteFormula: (id: string) => void;

  setJournal: (date: string, patch: Partial<JournalEntry>) => void;

  addNote: (n: Omit<StudyNote, "id" | "date">) => void;
  updateNote: (id: string, patch: Partial<StudyNote>) => void;
  deleteNote: (id: string) => void;

  unlockAchievement: (id: string) => void;

  importData: (json: string) => boolean;
  exportData: () => string;
  resetData: () => void;
}

const emptyTopicState = (): TopicState => ({
  done: false,
  actualHours: 0,
  revisions: 0,
  weak: false,
  favorite: false,
  bookmarked: false,
});

const defaultJournal = (): JournalEntry => ({
  mood: 0,
  focus: 0,
  energy: 0,
  sleep: 0,
  distractions: 0,
  timeWastedMin: 0,
  note: "",
});

const defaultProfile: Profile = {
  name: "",
  examName: "SSC CGL 2027",
  examDate: addDays(todayISO(), 365),
  startDate: todayISO(),
  dailyTargetHours: 6,
  weakSubjects: [],
  strongSubjects: [],
  preferredTime: "morning",
  daysOff: [],
};

/* Generate the day's task list from the adaptive plan + fixed daily rituals. */
function generateTasksFor(date: string, state: AppState): Task[] {
  const plan = planForDate(state.profile, state.topicState, date);
  const tasks: Task[] = [];
  for (const pt of plan.topics) {
    tasks.push({
      id: uid(),
      type: "theory",
      title: `Theory — ${pt.topicName} (${pt.subjectName}, ~${pt.hours}h)`,
      subject: pt.subject,
      done: false,
    });
    tasks.push({
      id: uid(),
      type: "practice",
      title: `Practice — 20 questions on ${pt.topicName}`,
      subject: pt.subject,
      done: false,
    });
  }
  const dueErrors = state.errors.filter((e) => e.nextRevision <= date).length;
  const dueTopics = Object.entries(state.topicState).filter(([, s]) => {
    if (!s.done || !s.completedOn) return false;
    const stage = clamp(s.revisions, 0, SR_INTERVALS.length - 1);
    const next = addDays(s.lastRevised ?? s.completedOn, SR_INTERVALS[stage]);
    return next <= date;
  }).length;
  tasks.push({
    id: uid(),
    type: "revision",
    title:
      dueErrors + dueTopics > 0
        ? `Revision — ${dueTopics} topic${dueTopics === 1 ? "" : "s"} + ${dueErrors} error note${dueErrors === 1 ? "" : "s"} due`
        : "Revision — quick recall of yesterday's topics",
    done: false,
  });
  if (new Date(date + "T00:00").getDay() === 0) {
    tasks.push({ id: uid(), type: "mock", title: "Mock test — full-length + analysis", done: false });
  }
  tasks.push({ id: uid(), type: "pyq", title: "PYQs — solve 15 previous year questions", done: false });
  tasks.push({ id: uid(), type: "vocabulary", title: "Vocabulary — learn today's 5 words", done: false });
  tasks.push({ id: uid(), type: "current-affairs", title: "Current affairs — note today's headlines", done: false });
  tasks.push({ id: uid(), type: "quiz", title: "Daily quiz — 10 rapid-fire questions, any subject", done: false });
  return tasks;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      onboarded: false,
      profile: defaultProfile,
      theme: "dark",
      accent: "amber",
      notificationsOn: false,

      topicState: {},
      studyLogs: {},
      tasks: {},
      habits: DEFAULT_HABITS,
      habitLog: {},
      freezeDays: [],
      mocks: [],
      pyqs: [],
      errors: [],
      currentAffairs: [],
      vocab: VOCAB_SEED,
      formulas: FORMULA_SEED,
      journal: {},
      notes: [],
      unlockedAchievements: {},

      completeOnboarding: (p) => set({ profile: p, onboarded: true }),
      setTheme: (t) => set({ theme: t }),
      setAccent: (a) => set({ accent: a }),
      setNotifications: (on) => set({ notificationsOn: on }),
      updateProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),

      toggleTopicDone: (id) =>
        set((s) => {
          const cur = s.topicState[id] ?? emptyTopicState();
          const done = !cur.done;
          return {
            topicState: {
              ...s.topicState,
              [id]: { ...cur, done, completedOn: done ? todayISO() : undefined },
            },
          };
        }),

      addTopicHours: (id, hours) =>
        set((s) => {
          const cur = s.topicState[id] ?? emptyTopicState();
          return {
            topicState: {
              ...s.topicState,
              [id]: { ...cur, actualHours: Math.max(0, +(cur.actualHours + hours).toFixed(2)) },
            },
          };
        }),

      reviseTopic: (id) =>
        set((s) => {
          const cur = s.topicState[id] ?? emptyTopicState();
          return {
            topicState: {
              ...s.topicState,
              [id]: { ...cur, revisions: cur.revisions + 1, lastRevised: todayISO() },
            },
          };
        }),

      toggleTopicFlag: (id, flag) =>
        set((s) => {
          const cur = s.topicState[id] ?? emptyTopicState();
          return { topicState: { ...s.topicState, [id]: { ...cur, [flag]: !cur[flag] } } };
        }),

      logStudy: (minutes, opts) =>
        set((s) => {
          const d = todayISO();
          const cur = s.studyLogs[d] ?? { minutes: 0, sessions: 0, pomodoros: 0 };
          return {
            studyLogs: {
              ...s.studyLogs,
              [d]: {
                minutes: cur.minutes + minutes,
                sessions: cur.sessions + 1,
                pomodoros: cur.pomodoros + (opts?.pomodoro ? 1 : 0),
              },
            },
          };
        }),

      ensureTasks: (date) => {
        const s = get();
        if (s.tasks[date]) return;
        if (!s.onboarded) return;
        set({ tasks: { ...s.tasks, [date]: generateTasksFor(date, s) } });
      },

      toggleTask: (date, id) =>
        set((s) => ({
          tasks: {
            ...s.tasks,
            [date]: (s.tasks[date] ?? []).map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
          },
        })),

      toggleHabit: (date, habitId) =>
        set((s) => {
          const day = { ...(s.habitLog[date] ?? {}) };
          day[habitId] = day[habitId] ? 0 : 1;
          return { habitLog: { ...s.habitLog, [date]: day } };
        }),

      bumpCount: (date, habitId, delta) =>
        set((s) => {
          const day = { ...(s.habitLog[date] ?? {}) };
          day[habitId] = Math.max(0, (day[habitId] ?? 0) + delta);
          return { habitLog: { ...s.habitLog, [date]: day } };
        }),

      useFreezeDay: (date) => {
        const s = get();
        if (s.freezeDays.length >= 3 || s.freezeDays.includes(date)) return false;
        set({ freezeDays: [...s.freezeDays, date] });
        return true;
      },

      addMock: (m) => set((s) => ({ mocks: [{ ...m, id: uid() }, ...s.mocks] })),
      deleteMock: (id) => set((s) => ({ mocks: s.mocks.filter((m) => m.id !== id) })),

      addPYQ: (p) => set((s) => ({ pyqs: [{ ...p, id: uid() }, ...s.pyqs] })),
      updatePYQ: (id, patch) =>
        set((s) => ({ pyqs: s.pyqs.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
      deletePYQ: (id) => set((s) => ({ pyqs: s.pyqs.filter((p) => p.id !== id) })),

      addError: (e) =>
        set((s) => ({
          errors: [
            {
              ...e,
              id: uid(),
              createdAt: todayISO(),
              stage: 0,
              nextRevision: nextRevisionDate(0),
            },
            ...s.errors,
          ],
        })),
      reviseError: (id) =>
        set((s) => ({
          errors: s.errors.map((e) =>
            e.id === id
              ? {
                  ...e,
                  stage: clamp(e.stage + 1, 0, SR_INTERVALS.length - 1),
                  lastRevised: todayISO(),
                  nextRevision: nextRevisionDate(clamp(e.stage + 1, 0, SR_INTERVALS.length - 1)),
                }
              : e
          ),
        })),
      deleteError: (id) => set((s) => ({ errors: s.errors.filter((e) => e.id !== id) })),

      addCA: (n) => set((s) => ({ currentAffairs: [{ ...n, id: uid() }, ...s.currentAffairs] })),
      updateCA: (id, patch) =>
        set((s) => ({
          currentAffairs: s.currentAffairs.map((n) => (n.id === id ? { ...n, ...patch } : n)),
        })),
      deleteCA: (id) =>
        set((s) => ({ currentAffairs: s.currentAffairs.filter((n) => n.id !== id) })),

      addWord: (w) =>
        set((s) => ({
          vocab: [{ ...w, id: uid(), learned: false, stage: 0, custom: true }, ...s.vocab],
        })),
      markWordLearned: (id) =>
        set((s) => ({
          vocab: s.vocab.map((v) =>
            v.id === id
              ? { ...v, learned: true, lastRevised: todayISO(), nextRevision: nextRevisionDate(0) }
              : v
          ),
        })),
      reviseWord: (id, remembered) =>
        set((s) => ({
          vocab: s.vocab.map((v) => {
            if (v.id !== id) return v;
            const stage = remembered ? clamp(v.stage + 1, 0, SR_INTERVALS.length - 1) : 0;
            return { ...v, stage, lastRevised: todayISO(), nextRevision: nextRevisionDate(stage) };
          }),
        })),

      addFormula: (f) => set((s) => ({ formulas: [{ ...f, id: uid(), bookmarked: false, custom: true }, ...s.formulas] })),
      toggleFormulaBookmark: (id) =>
        set((s) => ({
          formulas: s.formulas.map((f) => (f.id === id ? { ...f, bookmarked: !f.bookmarked } : f)),
        })),
      deleteFormula: (id) => set((s) => ({ formulas: s.formulas.filter((f) => f.id !== id) })),

      setJournal: (date, patch) =>
        set((s) => ({
          journal: { ...s.journal, [date]: { ...(s.journal[date] ?? defaultJournal()), ...patch } },
        })),

      addNote: (n) => set((s) => ({ notes: [{ ...n, id: uid(), date: todayISO() }, ...s.notes] })),
      updateNote: (id, patch) =>
        set((s) => ({ notes: s.notes.map((n) => (n.id === id ? { ...n, ...patch } : n)) })),
      deleteNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      unlockAchievement: (id) =>
        set((s) =>
          s.unlockedAchievements[id]
            ? s
            : { unlockedAchievements: { ...s.unlockedAchievements, [id]: todayISO() } }
        ),

      exportData: () => {
        const s = get();
        const { ...data } = s;
        const clean: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(data)) if (typeof v !== "function") clean[k] = v;
        return JSON.stringify({ app: "ssc-cgl-master", version: 1, exportedAt: new Date().toISOString(), data: clean }, null, 2);
      },

      importData: (json) => {
        try {
          const parsed = JSON.parse(json);
          if (parsed?.app !== "ssc-cgl-master" || !parsed?.data) return false;
          set(parsed.data);
          return true;
        } catch {
          return false;
        }
      },

      resetData: () =>
        set({
          onboarded: false,
          profile: defaultProfile,
          topicState: {},
          studyLogs: {},
          tasks: {},
          habits: DEFAULT_HABITS,
          habitLog: {},
          freezeDays: [],
          mocks: [],
          pyqs: [],
          errors: [],
          currentAffairs: [],
          vocab: VOCAB_SEED,
          formulas: FORMULA_SEED,
          journal: {},
          notes: [],
          unlockedAchievements: {},
        }),
    }),
    {
      name: "ssc-cgl-master",
      storage: createJSONStorage(() => localStorage),
      version: 1,
    }
  )
);

/* ---------------- IndexedDB auto-backup ----------------
   Every state change is mirrored (debounced) into IndexedDB so the
   data survives even if localStorage is cleared selectively. On boot,
   if localStorage is empty but a backup exists, it is restored.
------------------------------------------------------------- */
const DB_NAME = "ssc-cgl-master-db";
const STORE = "backup";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function idbSet(key: string, value: string) {
  try {
    const db = await openDB();
    await new Promise<void>((res, rej) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(value, key);
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  } catch {
    /* IndexedDB unavailable — localStorage still holds the data */
  }
}

export async function idbGet(key: string): Promise<string | null> {
  try {
    const db = await openDB();
    const val = await new Promise<string | null>((res, rej) => {
      const tx = db.transaction(STORE, "readonly");
      const rq = tx.objectStore(STORE).get(key);
      rq.onsuccess = () => res((rq.result as string) ?? null);
      rq.onerror = () => rej(rq.error);
    });
    db.close();
    return val;
  } catch {
    return null;
  }
}

let backupTimer: number | undefined;
export function startAutoBackup() {
  // restore if localStorage missing
  if (!localStorage.getItem("ssc-cgl-master")) {
    idbGet("state").then((v) => {
      if (v) {
        localStorage.setItem("ssc-cgl-master", v);
        useStore.persist.rehydrate();
      }
    });
  }
  useStore.subscribe(() => {
    window.clearTimeout(backupTimer);
    backupTimer = window.setTimeout(() => {
      const raw = localStorage.getItem("ssc-cgl-master");
      if (raw) idbSet("state", raw);
    }, 1500);
  });
}

/* ---------------- Derived selectors ---------------- */
export const totalStudyMinutes = (logs: Record<string, DayLog>) =>
  Object.values(logs).reduce((a, b) => a + b.minutes, 0);

export const mockAccuracy = (m: MockTest) => {
  const attempted = m.sections.reduce((a, s) => a + s.attempted, 0);
  const correct = m.sections.reduce((a, s) => a + s.correct, 0);
  return attempted === 0 ? 0 : Math.round((correct / attempted) * 100);
};

export const mockScore = (m: MockTest) => m.sections.reduce((a, s) => a + s.score, 0);
export const mockMax = (m: MockTest) => m.sections.reduce((a, s) => a + s.max, 0);
export const mockNegative = (m: MockTest) =>
  +(m.sections.reduce((a, s) => a + s.wrong, 0) * 0.5).toFixed(1);

export const completionPct = (topicState: Record<string, TopicState>) => {
  const flat = allTopicsFlat();
  const done = flat.filter((t) => topicState[t.id]?.done).length;
  return flat.length === 0 ? 0 : Math.round((done / flat.length) * 100);
};

export const subjectCompletion = (topicState: Record<string, TopicState>, subject: SubjectId) => {
  const flat = allTopicsFlat().filter((t) => t.subject === subject);
  const done = flat.filter((t) => topicState[t.id]?.done).length;
  return { done, total: flat.length, pct: flat.length ? Math.round((done / flat.length) * 100) : 0 };
};
