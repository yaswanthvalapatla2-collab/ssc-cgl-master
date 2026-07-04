import { motion, AnimatePresence } from "framer-motion";
import type { ReactNode, HTMLAttributes } from "react";

export function Card({
  children,
  className = "",
  hover = false,
  ...rest
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
} & HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`glass card-pad ${hover ? "glass-hover" : ""} ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  right,
}: {
  eyebrow?: string;
  title: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <div className="eyebrow mb-1">{eyebrow}</div>}
        <h1 className="display text-2xl sm:text-3xl">{title}</h1>
      </div>
      {right}
    </div>
  );
}

/* Circular progress ring */
export function Ring({
  pct,
  size = 120,
  stroke = 10,
  label,
  sub,
  color = "var(--accent)",
}: {
  pct: number;
  size?: number;
  stroke?: number;
  label?: ReactNode;
  sub?: string;
  color?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c - (Math.min(100, Math.max(0, pct)) / 100) * c;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: off }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="display" style={{ fontSize: size / 4.6 }}>
          {label ?? `${Math.round(pct)}%`}
        </div>
        {sub && <div className="t-muted text-[11px] font-medium">{sub}</div>}
      </div>
    </div>
  );
}

export function Bar({ pct, color = "var(--accent)", h = 8 }: { pct: number; color?: string; h?: number }) {
  return (
    <div className="w-full overflow-hidden rounded-full" style={{ background: "var(--border)", height: h }}>
      <motion.div
        className="h-full rounded-full"
        style={{ background: color }}
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      />
    </div>
  );
}

export function Stat({
  label,
  value,
  sub,
  icon,
  accent,
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  icon?: string;
  accent?: boolean;
}) {
  return (
    <Card hover className="flex items-start gap-3">
      {icon && (
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg"
          style={{ background: "var(--accent-soft)" }}
        >
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <div className="eyebrow">{label}</div>
        <div className={`display text-2xl ${accent ? "t-accent" : ""}`}>{value}</div>
        {sub && <div className="t-muted mt-0.5 truncate text-xs">{sub}</div>}
      </div>
    </Card>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={`glass max-h-[92vh] w-full overflow-y-auto rounded-b-none p-5 sm:rounded-b-[1.25rem] ${wide ? "sm:max-w-2xl" : "sm:max-w-md"}`}
            style={{ background: "var(--panel-solid)" }}
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", damping: 26, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="display text-lg">{title}</h2>
              <button className="btn btn-ghost px-2.5 py-1.5" onClick={onClose} aria-label="Close dialog">
                ✕
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Empty({ icon, title, sub }: { icon: string; title: string; sub: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-3 text-4xl">{icon}</div>
      <div className="display text-lg">{title}</div>
      <div className="t-muted mt-1 max-w-sm text-sm">{sub}</div>
    </div>
  );
}

export function RatingDots({
  value,
  onChange,
  max = 5,
}: {
  value: number;
  onChange: (v: number) => void;
  max?: number;
}) {
  return (
    <div className="flex gap-1.5">
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          onClick={() => onChange(n === value ? 0 : n)}
          aria-label={`Rate ${n} of ${max}`}
          className="h-6 w-6 rounded-full transition-transform hover:scale-110"
          style={{
            background: n <= value ? "var(--accent)" : "var(--border)",
            boxShadow: n <= value ? "0 0 8px var(--accent-soft)" : undefined,
          }}
        />
      ))}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <div className="eyebrow mb-1.5">{label}</div>
      {children}
    </label>
  );
}

export const pageAnim = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3, ease: "easeOut" as const },
};
