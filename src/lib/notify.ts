import { useStore } from "./store";
import { isDue, todayISO } from "./utils";

/* Offline reminders — everything runs locally while the app is open.
   No server, no push service. */

let interval: number | undefined;
const firedToday = new Set<string>();
let firedDate = todayISO();

function fire(key: string, title: string, body: string) {
  if (firedDate !== todayISO()) {
    firedToday.clear();
    firedDate = todayISO();
  }
  if (firedToday.has(key)) return;
  firedToday.add(key);
  if ("Notification" in window && Notification.permission === "granted") {
    try {
      new Notification(title, { body, icon: `${import.meta.env.BASE_URL}favicon.svg` });
    } catch {
      /* some browsers block constructor — fall through silently */
    }
  }
}

export async function requestPermission(): Promise<boolean> {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  const res = await Notification.requestPermission();
  return res === "granted";
}

const STUDY_HOUR: Record<string, number> = { morning: 6, afternoon: 14, night: 20 };

export function startReminders() {
  stopReminders();
  interval = window.setInterval(() => {
    const s = useStore.getState();
    if (!s.onboarded || !s.notificationsOn) return;
    const now = new Date();
    const h = now.getHours();
    const min = now.getMinutes();
    const today = todayISO();
    const studied = s.studyLogs[today]?.minutes ?? 0;

    // Study reminder at preferred time if nothing studied yet
    if (h === STUDY_HOUR[s.profile.preferredTime] && min < 5 && studied < 10) {
      fire("study", "Time to study 📚", `Your ${s.profile.dailyTargetHours}h target is waiting. Start a focus session now.`);
    }
    // Revision reminder in the evening if items are due
    const dueErrors = s.errors.filter((e) => e.nextRevision <= today).length;
    const dueWords = s.vocab.filter((v) => v.learned && isDue(v.nextRevision)).length;
    if (h === 18 && min < 5 && dueErrors + dueWords > 0) {
      fire("revision", "Revision due 🔁", `${dueErrors} error notes and ${dueWords} words are due today.`);
    }
    // Mock reminder on Sunday morning
    if (now.getDay() === 0 && h === 9 && min < 5) {
      fire("mock", "Mock test day 🎯", "It's Sunday — take a full-length mock and log the analysis.");
    }
    // Water reminder every 2 hours during the day
    if (h >= 8 && h <= 22 && h % 2 === 0 && min < 5) {
      fire(`water-${h}`, "Hydrate 💧", "Drink a glass of water and log it in your habit tracker.");
    }
    // Sleep reminder
    if (h === 23 && min < 5) {
      fire("sleep", "Wind down 😴", "Sleep fuels memory consolidation. Close the books and rest.");
    }
  }, 60 * 1000);
}

export function stopReminders() {
  if (interval) window.clearInterval(interval);
  interval = undefined;
}
