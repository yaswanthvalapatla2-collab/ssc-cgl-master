// ---------- Syllabus ----------
export interface Topic {
  id: string;
  name: string;
  estHours: number;
  subtopics: string[];
}

export interface Unit {
  id: string;
  name: string;
  topics: Topic[];
}

export interface Subject {
  id: SubjectId;
  name: string;
  short: string;
  color: string;
  units: Unit[];
}

export type SubjectId = "quant" | "reasoning" | "english" | "ga" | "computer";

export interface TopicState {
  done: boolean;
  completedOn?: string; // ISO date
  actualHours: number;
  revisions: number;
  lastRevised?: string;
  weak: boolean;
  favorite: boolean;
  bookmarked: boolean;
}

// ---------- Profile / onboarding ----------
export interface Profile {
  name: string;
  photo?: string; // data URL
  examName: string; // e.g. "SSC CGL 2027"
  examDate: string; // ISO date
  startDate: string; // ISO date
  dailyTargetHours: number;
  weakSubjects: SubjectId[];
  strongSubjects: SubjectId[];
  preferredTime: "morning" | "afternoon" | "night";
  daysOff: number[]; // 0=Sun..6=Sat
}

// ---------- Study logging ----------
export interface DayLog {
  minutes: number;
  sessions: number;
  pomodoros: number;
}

// ---------- Tasks ----------
export type TaskType =
  | "theory"
  | "practice"
  | "revision"
  | "mock"
  | "pyq"
  | "vocabulary"
  | "current-affairs"
  | "quiz";

export interface Task {
  id: string;
  type: TaskType;
  title: string;
  subject?: SubjectId;
  done: boolean;
}

// ---------- Habits ----------
export interface Habit {
  id: string;
  name: string;
  icon: string;
  kind: "check" | "count";
  target?: number; // for count habits (water glasses)
}

export type HabitLog = Record<string, Record<string, number>>; // date -> habitId -> value (0/1 or count)

// ---------- Mock tests ----------
export interface MockSection {
  name: string;
  score: number;
  max: number;
  attempted: number;
  correct: number;
  wrong: number;
}

export interface MockTest {
  id: string;
  date: string;
  name: string;
  difficulty: "easy" | "moderate" | "hard";
  timeTakenMin: number;
  sections: MockSection[];
}

// ---------- PYQs ----------
export interface PYQ {
  id: string;
  subject: SubjectId;
  chapter: string;
  year: string;
  difficulty: "easy" | "moderate" | "hard";
  status: "unsolved" | "solved" | "wrong";
  revisions: number;
  bookmarked: boolean;
  favorite: boolean;
  note: string;
}

// ---------- Error notebook ----------
export interface ErrorNote {
  id: string;
  question: string;
  subject: SubjectId;
  reason: string;
  concept: string;
  createdAt: string;
  stage: number; // index into SR intervals
  lastRevised?: string;
  nextRevision: string;
  source: "manual" | "mock" | "pyq";
}

// ---------- Current affairs ----------
export interface CANote {
  id: string;
  date: string;
  title: string;
  content: string;
  category: string;
  bookmarked: boolean;
  important: boolean;
}

// ---------- Vocabulary ----------
export interface VocabWord {
  id: string;
  word: string;
  meaning: string;
  example: string;
  synonyms: string[];
  antonyms: string[];
  learned: boolean;
  stage: number;
  lastRevised?: string;
  nextRevision?: string;
  custom?: boolean;
}

// ---------- Formula book ----------
export interface Formula {
  id: string;
  subject: SubjectId;
  chapter: string;
  title: string;
  body: string;
  bookmarked: boolean;
  custom?: boolean;
}

// ---------- Journal ----------
export interface JournalEntry {
  mood: number; // 1..5
  focus: number;
  energy: number;
  sleep: number;
  distractions: number;
  timeWastedMin: number;
  note: string;
}

// ---------- Notes ----------
export interface StudyNote {
  id: string;
  date: string;
  title: string;
  body: string; // markdown
  color: "amber" | "green" | "violet" | "sky";
  pinned: boolean;
}

// ---------- Achievements ----------
export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  icon: string;
}

// ---------- Plan ----------
export interface PlanTopic {
  topicId: string;
  subject: SubjectId;
  subjectName: string;
  unitName: string;
  topicName: string;
  hours: number;
  kind: "study" | "revise";
}

export interface PlanDay {
  date: string;
  off: boolean;
  topics: PlanTopic[];
}
