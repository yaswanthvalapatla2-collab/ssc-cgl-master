import { motion } from "framer-motion";
import { Card, Ring, SectionTitle, pageAnim } from "../components/ui";
import { completionPct, totalStudyMinutes, useStore } from "../lib/store";
import { ACHIEVEMENTS } from "../lib/data";
import { addDays, computeStreak, daysBetween, fmtDate, todayISO } from "../lib/utils";

export default function Goals() {
  const { studyLogs, profile, topicState, freezeDays, unlockedAchievements } = useStore();
  const today = todayISO();

  const todayMin = studyLogs[today]?.minutes ?? 0;
  const dailyGoal = profile.dailyTargetHours * 60;

  let weekMin = 0;
  for (let i = 0; i < 7; i++) weekMin += studyLogs[addDays(today, -i)]?.minutes ?? 0;
  const weekGoal = dailyGoal * 6;

  let monthMin = 0;
  for (let i = 0; i < 30; i++) monthMin += studyLogs[addDays(today, -i)]?.minutes ?? 0;
  const monthGoal = dailyGoal * 26;

  const comp = completionPct(topicState);
  const totalHours = totalStudyMinutes(studyLogs) / 60;
  const streak = computeStreak(profile, studyLogs, freezeDays);

  const daysIntoJourney = Math.max(1, daysBetween(profile.startDate, today) + 1);
  const totalJourney = Math.max(1, daysBetween(profile.startDate, profile.examDate));
  const expectedCompletion = Math.min(100, Math.round((daysIntoJourney / totalJourney) * 100));

  const goals = [
    { label: "Daily target", pct: Math.min(100, (todayMin / dailyGoal) * 100), detail: `${Math.round(todayMin / 6) / 10}h / ${profile.dailyTargetHours}h`, color: "var(--accent)" },
    { label: "Weekly target", pct: Math.min(100, (weekMin / weekGoal) * 100), detail: `${Math.round(weekMin / 60)}h / ${Math.round(weekGoal / 60)}h`, color: "#4ADE80" },
    { label: "Monthly target", pct: Math.min(100, (monthMin / monthGoal) * 100), detail: `${Math.round(monthMin / 60)}h / ${Math.round(monthGoal / 60)}h`, color: "#8B8CF6" },
    { label: "Syllabus goal", pct: comp, detail: `${comp}% · on-track ${expectedCompletion}%`, color: "#38BDF8" },
  ];

  const unlockedCount = Object.keys(unlockedAchievements).length;

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <SectionTitle eyebrow="Targets & rewards" title="Goals & Achievements" right={<div className="badge">🏆 {unlockedCount}/{ACHIEVEMENTS.length} unlocked</div>} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {goals.map((g) => (
          <Card key={g.label} className="flex flex-col items-center text-center">
            <Ring pct={g.pct} size={104} stroke={9} color={g.color} />
            <div className="mt-2 text-sm font-semibold">{g.label}</div>
            <div className="t-muted text-xs">{g.detail}</div>
          </Card>
        ))}
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="display text-lg">Journey pace</div>
            <div className="t-muted text-sm">Day {daysIntoJourney} of {totalJourney}. You're at {comp}% syllabus; the steady pace line is {expectedCompletion}%.</div>
          </div>
          <div className="badge" style={{ background: comp >= expectedCompletion ? "rgba(74,222,128,0.18)" : "rgba(248,113,113,0.18)" }}>
            {comp >= expectedCompletion ? "✅ On or ahead of pace" : "⚠️ Behind pace — push a little"}
          </div>
        </div>
      </Card>

      <div>
        <div className="eyebrow mb-2">Achievements</div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {ACHIEVEMENTS.map((a) => {
            const unlocked = !!unlockedAchievements[a.id];
            const progress = achievementProgress(a.id, { streak: streak.longest, hours: totalHours });
            return (
              <Card key={a.id} className="text-center" style={{ opacity: unlocked ? 1 : 0.62 }}>
                <div className="text-3xl" style={{ filter: unlocked ? "none" : "grayscale(1)" }}>{a.icon}</div>
                <div className="mt-1.5 text-sm font-semibold">{a.title}</div>
                <div className="t-muted text-xs">{a.desc}</div>
                {unlocked ? (
                  <div className="badge mt-2">Unlocked {fmtDate(unlockedAchievements[a.id], { day: "numeric", month: "short" })}</div>
                ) : progress !== null ? (
                  <div className="mt-2">
                    <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ background: "var(--border)" }}>
                      <div className="h-full rounded-full" style={{ width: `${progress}%`, background: "var(--accent)" }} />
                    </div>
                    <div className="t-muted mt-1 text-[10px]">{progress}%</div>
                  </div>
                ) : (
                  <div className="t-muted mt-2 text-[10px]">Locked</div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

function achievementProgress(id: string, ctx: { streak: number; hours: number }): number | null {
  const streakTargets: Record<string, number> = { streak7: 7, streak15: 15, streak30: 30, streak50: 50, streak100: 100, streak180: 180, streak365: 365 };
  const hourTargets: Record<string, number> = { h100: 100, h250: 250, h500: 500, h1000: 1000 };
  if (streakTargets[id]) return Math.min(99, Math.round((ctx.streak / streakTargets[id]) * 100));
  if (hourTargets[id]) return Math.min(99, Math.round((ctx.hours / hourTargets[id]) * 100));
  return null;
}
