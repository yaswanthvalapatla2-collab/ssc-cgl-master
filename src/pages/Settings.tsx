import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Card, SectionTitle, pageAnim } from "../components/ui";
import { useStore, type Accent } from "../lib/store";
import { requestPermission } from "../lib/notify";

const ACCENTS: { id: Accent; label: string; color: string }[] = [
  { id: "amber", label: "Lamp Amber", color: "#FFB454" },
  { id: "green", label: "Leaf Green", color: "#4ADE80" },
  { id: "violet", label: "Iris Violet", color: "#8B8CF6" },
  { id: "sky", label: "Sky Blue", color: "#38BDF8" },
  { id: "rose", label: "Rose", color: "#FB7185" },
];

export default function Settings() {
  const theme = useStore((s) => s.theme);
  const accent = useStore((s) => s.accent);
  const notificationsOn = useStore((s) => s.notificationsOn);
  const setTheme = useStore((s) => s.setTheme);
  const setAccent = useStore((s) => s.setAccent);
  const setNotifications = useStore((s) => s.setNotifications);
  const exportData = useStore((s) => s.exportData);
  const importData = useStore((s) => s.importData);
  const resetData = useStore((s) => s.resetData);

  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);

  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(""), 3000); };

  const handleExport = () => {
    const json = exportData();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ssc-cgl-master-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flash("Backup downloaded ✅");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importData(reader.result as string);
      flash(ok ? "Data restored ✅ — reloading…" : "Import failed — invalid backup file ❌");
      if (ok) setTimeout(() => window.location.reload(), 800);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleNotifications = async (on: boolean) => {
    if (on) {
      const granted = await requestPermission();
      if (!granted) { flash("Notification permission denied by browser ❌"); return; }
    }
    setNotifications(on);
    flash(on ? "Reminders enabled 🔔" : "Reminders turned off");
  };

  const handleReset = () => {
    if (!confirmReset) { setConfirmReset(true); return; }
    resetData();
    window.location.reload();
  };

  return (
    <motion.div {...pageAnim} className="space-y-5">
      <SectionTitle eyebrow="Preferences & data" title="Settings" />

      {msg && <div className="glass card-pad text-sm t-accent">{msg}</div>}

      <Card>
        <div className="display mb-3 text-lg">Appearance</div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold">Theme</div>
            <div className="t-muted text-xs">Dark is tuned for late-night study sessions.</div>
          </div>
          <div className="flex gap-1.5">
            <button className={`chip ${theme === "light" ? "on" : ""}`} onClick={() => setTheme("light")}>☀️ Light</button>
            <button className={`chip ${theme === "dark" ? "on" : ""}`} onClick={() => setTheme("dark")}>🌙 Dark</button>
          </div>
        </div>
        <div>
          <div className="mb-2 text-sm font-semibold">Accent colour</div>
          <div className="flex flex-wrap gap-2">
            {ACCENTS.map((a) => (
              <button
                key={a.id}
                onClick={() => setAccent(a.id)}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition-all"
                style={{ border: `1px solid ${accent === a.id ? a.color : "var(--border)"}`, background: accent === a.id ? `${a.color}1a` : "transparent" }}
              >
                <span className="h-4 w-4 rounded-full" style={{ background: a.color }} />
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <div>
            <div className="display text-lg">Offline reminders</div>
            <div className="t-muted text-xs">Study nudge at your preferred time, revision-due at 6pm, Sunday mock, water & sleep pings. All local — nothing leaves your device.</div>
          </div>
          <button
            role="switch"
            aria-checked={notificationsOn}
            onClick={() => handleNotifications(!notificationsOn)}
            className="relative h-7 w-12 shrink-0 rounded-full transition-colors"
            style={{ background: notificationsOn ? "var(--accent)" : "var(--border)" }}
          >
            <span className="absolute top-1 h-5 w-5 rounded-full bg-white transition-all" style={{ left: notificationsOn ? 24 : 4 }} />
          </button>
        </div>
      </Card>

      <Card>
        <div className="display mb-1 text-lg">Backup & restore</div>
        <div className="t-muted mb-3 text-sm">Your entire journey lives on this device. Export a JSON backup to keep it safe or move to another device.</div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-accent" onClick={handleExport}>⬇️ Export backup (JSON)</button>
          <button className="btn" onClick={() => fileRef.current?.click()}>⬆️ Import backup</button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={handleImport} />
        </div>
      </Card>

      <Card style={{ borderColor: "rgba(248,113,113,0.4)" }}>
        <div className="display mb-1 text-lg text-rose-400">Danger zone</div>
        <div className="t-muted mb-3 text-sm">Reset wipes all progress, logs, notes and settings, and restarts onboarding. This cannot be undone — export a backup first.</div>
        <div className="flex items-center gap-2">
          <button className="btn btn-danger" onClick={handleReset}>{confirmReset ? "Tap again to confirm reset" : "Reset all data"}</button>
          {confirmReset && <button className="btn btn-ghost" onClick={() => setConfirmReset(false)}>Cancel</button>}
        </div>
      </Card>

      <div className="pt-2 text-center">
        <div className="display text-sm">SSC CGL MASTER</div>
        <div className="t-muted text-xs">Your 365-day offline study companion · v1.0</div>
        <div className="mt-1 text-xs" style={{ color: "var(--accent)" }}>Crafted by Valapatla Yaswanth</div>
      </div>
    </motion.div>
  );
}
