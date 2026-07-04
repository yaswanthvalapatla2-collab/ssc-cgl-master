import { allTopicsFlat, QUOTES, SR_INTERVALS } from "./data";
import type { PlanDay, PlanTopic, Profile, SubjectId, TopicState } from "./types";

/* ---------------- Dates ---------------- */
export const iso = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const todayISO = () => iso(new Date());

export const parseISO = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (s: string, n: number) => {
  const d = parseISO(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};

export const daysBetween = (a: string, b: string) =>
  Math.round((parseISO(b).getTime() - parseISO(a).getTime()) / 86400000);

export const fmtDate = (s: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) =>
  parseISO(s).toLocaleDateString("en-IN", opts);

export const fmtShort = (s: string) => parseISO(s).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export const weekdayOf = (s: string) => parseISO(s).getDay();

export const dayOfYear = (d = new Date()) =>
  Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 86400000);

export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

export const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

export const fmtHours = (min: number) => {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
};

/* ---------------- Quote of the day ---------------- */
export const quoteOfTheDay = () => QUOTES[dayOfYear() % QUOTES.length];

/* ---------------- Study-day helpers ---------------- */
export const isDayOff = (date: string, profile: Profile) => profile.daysOff.includes(weekdayOf(date));

/** All calendar days from start to exam (inclusive), capped at 366 entries. */
export const journeyDates = (profile: Profile): string[] => {
  const out: string[] = [];
  let d = profile.startDate;
  const total = Math.min(daysBetween(profile.startDate, profile.examDate), 366);
  for (let i = 0; i <= total; i++) {
    out.push(d);
    d = addDays(d, 1);
  }
  return out;
};

/* ---------------- Adaptive 365-day planner ----------------
   The plan is DERIVED, never stored. It distributes all incomplete
   topics over the remaining study days from "today" forward, so if a
   day is missed the syllabus automatically redistributes itself.
   Weak subjects get a 25% time buffer and are scheduled earlier
   within each round-robin cycle. Two to three subjects interleave
   per day to avoid monotony.
------------------------------------------------------------- */
export function buildPlan(
  profile: Profile,
  topicState: Record<string, TopicState>,
  from: string,
  daysWanted: number
): PlanDay[] {
  const flat = allTopicsFlat();
  const weak = new Set(profile.weakSubjects);

  // Remaining topics with a weighted hour budget.
  type Rem = PlanTopic & { left: number };
  const bySubject = new Map<SubjectId, Rem[]>();
  for (const tp of flat) {
    const st = topicState[tp.id];
    if (st?.done) continue;
    const hours = tp.estHours * (weak.has(tp.subject) ? 1.25 : 1);
    const item: Rem = {
      topicId: tp.id,
      subject: tp.subject,
      subjectName: tp.subjectName,
      unitName: tp.unitName,
      topicName: tp.name,
      hours,
      left: hours,
      kind: "study",
    };
    const arr = bySubject.get(tp.subject) ?? [];
    arr.push(item);
    bySubject.set(tp.subject, arr);
  }

  // Subject order: weak first for earlier attention.
  const order = [...bySubject.keys()].sort((a, b) => Number(weak.has(b)) - Number(weak.has(a)));
  const queues = order.map((s) => bySubject.get(s)!).filter((q) => q.length > 0);

  const days: PlanDay[] = [];
  let cursor = from;
  let qi = 0;
  const studyBudget = Math.max(1, profile.dailyTargetHours) * 0.8; // 20% of each day reserved for tasks/revision

  for (let i = 0; i < daysWanted; i++) {
    if (daysBetween(profile.startDate, cursor) < 0 || daysBetween(cursor, profile.examDate) < 0) {
      days.push({ date: cursor, off: true, topics: [] });
      cursor = addDays(cursor, 1);
      continue;
    }
    if (isDayOff(cursor, profile)) {
      days.push({ date: cursor, off: true, topics: [] });
      cursor = addDays(cursor, 1);
      continue;
    }
    let budget = studyBudget;
    const topics: PlanTopic[] = [];
    let guard = 0;
    while (budget > 0.24 && queues.some((q) => q.length) && guard < 24) {
      guard++;
      // round-robin over subjects
      let hops = 0;
      while (queues[qi % queues.length].length === 0 && hops < queues.length) {
        qi++;
        hops++;
      }
      const q = queues[qi % queues.length];
      if (!q.length) break;
      const item = q[0];
      const take = Math.min(item.left, budget, Math.max(1.5, studyBudget / 2));
      topics.push({ ...item, hours: Math.round(take * 4) / 4 });
      item.left -= take;
      budget -= take;
      if (item.left <= 0.1) q.shift();
      qi++; // next subject next slot
    }
    days.push({ date: cursor, off: false, topics });
    cursor = addDays(cursor, 1);
  }
  return days;
}

export const planForDate = (
  profile: Profile,
  topicState: Record<string, TopicState>,
  date: string
): PlanDay => {
  const from = todayISO() < date ? todayISO() : date;
  const span = daysBetween(from, date) + 1;
  const plan = buildPlan(profile, topicState, from, span);
  return plan[plan.length - 1];
};

/* ---------------- Streaks ----------------
   A day counts as kept when ≥25 minutes were studied, OR it is a
   scheduled day off, OR a freeze day, OR it was recovered by a
   double-target day immediately after (Recovery Challenge).
------------------------------------------------------------- */
export interface StreakInfo {
  current: number;
  longest: number;
  weekly: number; // consecutive fully-kept weeks
  monthly: number; // consecutive fully-kept months
  missedYesterday: boolean;
  recoveryTargetMin: number;
  frozenToday: boolean;
}

export function computeStreak(
  profile: Profile,
  logs: Record<string, { minutes: number }>,
  freezeDays: string[],
  today = todayISO()
): StreakInfo {
  const start = profile.startDate;
  const frozen = new Set(freezeDays);
  const minMin = 25;
  const doubleMin = profile.dailyTargetHours * 60 * 2;

  const kept = (date: string): boolean => {
    if (isDayOff(date, profile)) return true;
    if (frozen.has(date)) return true;
    if ((logs[date]?.minutes ?? 0) >= minMin) return true;
    // recovery: next day hit double target
    const next = addDays(date, 1);
    if ((logs[next]?.minutes ?? 0) >= doubleMin) return true;
    return false;
  };

  // current streak — today adds only once studied; an unfinished today never breaks it
  let current = 0;
  let d = today;
  if (!isDayOff(d, profile) && (logs[d]?.minutes ?? 0) >= minMin) current++;
  d = addDays(d, -1);
  while (daysBetween(start, d) >= 0) {
    if (!kept(d)) break;
    // off days and freeze days are neutral: they keep the chain but add nothing
    if (!isDayOff(d, profile) && !frozen.has(d)) current++;
    d = addDays(d, -1);
  }

  // longest streak across the whole journey
  let longest = 0;
  let run = 0;
  for (let dd = start; daysBetween(dd, today) >= 0; dd = addDays(dd, 1)) {
    if (isDayOff(dd, profile) || frozen.has(dd)) continue; // neutral
    if (kept(dd)) {
      run++;
      longest = Math.max(longest, run);
    } else if (dd !== today) {
      run = 0;
    }
  }
  longest = Math.max(longest, current);

  // weekly streak: count consecutive weeks (ending this week) where every study day was kept
  const weekKept = (anchor: string) => {
    const day = weekdayOf(anchor);
    const monday = addDays(anchor, -((day + 6) % 7));
    for (let i = 0; i < 7; i++) {
      const dd = addDays(monday, i);
      if (daysBetween(start, dd) < 0 || daysBetween(dd, today) < 0) continue;
      if (dd === today) continue;
      if (!kept(dd)) return false;
    }
    return true;
  };
  let weekly = 0;
  let wAnchor = today;
  while (daysBetween(start, wAnchor) >= 0 && weekKept(wAnchor)) {
    weekly++;
    wAnchor = addDays(wAnchor, -7);
  }

  // monthly streak
  const monthKept = (anchor: string) => {
    const a = parseISO(anchor);
    const first = iso(new Date(a.getFullYear(), a.getMonth(), 1));
    const last = iso(new Date(a.getFullYear(), a.getMonth() + 1, 0));
    for (let dd = first; daysBetween(dd, last) >= 0; dd = addDays(dd, 1)) {
      if (daysBetween(start, dd) < 0 || daysBetween(dd, today) <= 0) continue;
      if (!kept(dd)) return false;
    }
    return true;
  };
  let monthly = 0;
  let mAnchor = today;
  while (daysBetween(start, mAnchor) >= 0 && monthKept(mAnchor)) {
    monthly++;
    const a = parseISO(mAnchor);
    mAnchor = iso(new Date(a.getFullYear(), a.getMonth() - 1, 15));
  }

  const yesterday = addDays(today, -1);
  const missedYesterday =
    daysBetween(start, yesterday) >= 0 &&
    !isDayOff(yesterday, profile) &&
    !frozen.has(yesterday) &&
    (logs[yesterday]?.minutes ?? 0) < minMin;

  return {
    current,
    longest,
    weekly,
    monthly,
    missedYesterday,
    recoveryTargetMin: doubleMin,
    frozenToday: frozen.has(today),
  };
}

/* ---------------- Spaced repetition ---------------- */
export const nextRevisionDate = (stage: number, from = todayISO()) =>
  addDays(from, SR_INTERVALS[clamp(stage, 0, SR_INTERVALS.length - 1)]);

export const isDue = (nextRevision?: string) => !!nextRevision && nextRevision <= todayISO();

/* ---------------- Composite scores ---------------- */
export function consistencyScore(profile: Profile, logs: Record<string, { minutes: number }>) {
  const today = todayISO();
  let studyDays = 0;
  let keptDays = 0;
  for (let i = 29; i >= 0; i--) {
    const d = addDays(today, -i);
    if (daysBetween(profile.startDate, d) < 0) continue;
    if (isDayOff(d, profile)) continue;
    studyDays++;
    if ((logs[d]?.minutes ?? 0) >= 25) keptDays++;
  }
  return studyDays === 0 ? 0 : Math.round((keptDays / studyDays) * 100);
}

export function productivityScore(
  targetHours: number,
  todayMin: number,
  tasksDone: number,
  tasksTotal: number,
  distractions: number
) {
  const hoursPart = clamp(todayMin / (targetHours * 60), 0, 1) * 55;
  const taskPart = (tasksTotal ? tasksDone / tasksTotal : 0) * 35;
  const distractionPenalty = clamp(distractions * 2, 0, 15);
  return Math.round(clamp(hoursPart + taskPart + 10 - distractionPenalty, 0, 100));
}

export function examReadiness(
  completionPct: number,
  avgMockAccuracy: number,
  consistency: number,
  revisionHealth: number
) {
  return Math.round(
    clamp(completionPct * 0.4 + avgMockAccuracy * 0.25 + consistency * 0.2 + revisionHealth * 0.15, 0, 100)
  );
}

/** Rule-based personal rank prediction from best recent mock percentage. */
export function predictRank(avgPct: number): { band: string; note: string } {
  if (avgPct >= 90) return { band: "Top 100 zone", note: "Elite range — protect accuracy and speed." };
  if (avgPct >= 82) return { band: "Top 500 zone", note: "Interview-of-your-dreams range. Sharpen weak sections." };
  if (avgPct >= 74) return { band: "Top 2,000 zone", note: "Strong selection range for most posts." };
  if (avgPct >= 65) return { band: "Top 10,000 zone", note: "On the bubble — push mocks weekly." };
  if (avgPct >= 50) return { band: "Qualifying zone", note: "Cutoff range. Double down on your two weakest chapters." };
  if (avgPct > 0) return { band: "Building zone", note: "Foundation phase — accuracy first, speed later." };
  return { band: "No data yet", note: "Take your first mock to unlock rank prediction." };
}

/** Very small markdown renderer: headings, bold, italics, code, lists, highlight. */
export function renderMarkdown(md: string): string {
  const esc = md.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const lines = esc.split("\n");
  let html = "";
  let inList = false;
  for (const raw of lines) {
    let line = raw;
    if (/^\s*[-*]\s+/.test(line)) {
      if (!inList) {
        html += "<ul>";
        inList = true;
      }
      html += `<li>${inline(line.replace(/^\s*[-*]\s+/, ""))}</li>`;
      continue;
    }
    if (inList) {
      html += "</ul>";
      inList = false;
    }
    if (/^###\s+/.test(line)) html += `<h3>${inline(line.replace(/^###\s+/, ""))}</h3>`;
    else if (/^##\s+/.test(line)) html += `<h2>${inline(line.replace(/^##\s+/, ""))}</h2>`;
    else if (/^#\s+/.test(line)) html += `<h1>${inline(line.replace(/^#\s+/, ""))}</h1>`;
    else if (line.trim() === "") html += "<br/>";
    else html += `<p>${inline(line)}</p>`;
  }
  if (inList) html += "</ul>";
  return html;

  function inline(s: string) {
    return s
      .replace(/==(.+?)==/g, "<mark>$1</mark>")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/`(.+?)`/g, "<code>$1</code>");
  }
}
