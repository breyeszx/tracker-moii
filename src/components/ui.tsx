import type { ReactNode } from "react";
import { pct } from "@/lib/labels";
import { recText, winRate, type Rec } from "@/lib/stats";
import type { Result } from "@/lib/types";

const RESULT_STYLE: Record<Result, string> = {
  W: "bg-win/15 text-win border-win/30",
  L: "bg-loss/15 text-loss border-loss/30",
  T: "bg-tie/15 text-tie border-tie/30",
};
const RESULT_LABEL: Record<Result, string> = { W: "Victoria", L: "Derrota", T: "Empate" };

export function ResultChip({ result, short = false }: { result: Result; short?: boolean }) {
  return (
    <span
      className={`inline-flex h-6 items-center justify-center rounded-md border px-2 text-xs font-semibold ${RESULT_STYLE[result]} ${short ? "w-6 px-0" : ""}`}
    >
      {short ? result : RESULT_LABEL[result]}
    </span>
  );
}

export function MoiiBadge() {
  return (
    <span className="rounded-md bg-accent/15 px-1.5 py-0.5 align-middle text-[11px] font-semibold text-accent">
      Moii
    </span>
  );
}

export function winRateColor(rate: number | null) {
  if (rate === null) return "text-muted";
  return rate >= 0.55 ? "text-win" : rate < 0.45 ? "text-loss" : "text-ink";
}

/** Barra apilada victorias / empates / derrotas. */
export function RecordBar({ rec }: { rec: Rec }) {
  const total = rec.w + rec.l + rec.t;
  if (!total) return <div className="h-1.5 rounded-full bg-surface-2" />;
  return (
    <div className="flex h-1.5 gap-px overflow-hidden rounded-full bg-surface-2">
      <div className="bg-win" style={{ width: `${(rec.w / total) * 100}%` }} />
      <div className="bg-tie" style={{ width: `${(rec.t / total) * 100}%` }} />
      <div className="bg-loss" style={{ width: `${(rec.l / total) * 100}%` }} />
    </div>
  );
}

export function StatTile({
  label,
  rec,
  hint,
}: {
  label: string;
  rec: Rec;
  hint?: ReactNode;
}) {
  const rate = winRate(rec);
  return (
    <div className="card p-4">
      <div className="text-xs font-medium tracking-wide text-muted uppercase">{label}</div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className={`text-2xl font-semibold tabular-nums ${winRateColor(rate)}`}>{pct(rate)}</span>
        <span className="text-sm text-muted tabular-nums">{recText(rec)}</span>
      </div>
      <div className="mt-3">
        <RecordBar rec={rec} />
      </div>
      {hint && <div className="mt-2 text-xs text-muted">{hint}</div>}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="max-w-sm text-sm text-muted">{children}</div>
    </div>
  );
}

export function Loading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Cargando">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-surface" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-surface" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-2xl bg-surface" />
    </div>
  );
}
