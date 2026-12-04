"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DeckBadge, DeckSprites } from "@/components/sprites";
import { RecordBar, StatTile, winRateColor } from "@/components/ui";
import { FORMATS, formatDate, pct } from "@/lib/labels";
import { deckName } from "@/lib/pokemon";
import { computeStats, recText, recTotal, tournamentRecord, winRate, type Rec } from "@/lib/stats";
import type { Archetype, Match, Tournament } from "@/lib/types";

const PERIODS = [
  { value: "all", label: "Todo" },
  { value: "year", label: "Este año" },
  { value: "90", label: "90 días" },
  { value: "30", label: "30 días" },
];

function cutoff(period: string, today: string) {
  if (period === "all") return null;
  if (period === "year") return `${today.slice(0, 4)}-01-01`;
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - Number(period));
  return d.toISOString().slice(0, 10);
}

function SplitRow({ label, rec, unit }: { label: string; rec: Rec; unit: string }) {
  const rate = winRate(rec);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span>{label}</span>
        <span className={`font-semibold tabular-nums ${winRateColor(rate)}`}>{pct(rate)}</span>
      </div>
      <div className="mt-1.5">
        <RecordBar rec={rec} />
      </div>
      <div className="mt-1 text-xs text-muted tabular-nums">
        {recText(rec)} · {recTotal(rec)} {unit}
      </div>
    </div>
  );
}

export function DashboardView({
  tournaments,
  matches,
  archetypes,
  today,
}: {
  tournaments: Tournament[];
  matches: Match[];
  archetypes: Archetype[];
  today: string;
}) {
  const [deck, setDeck] = useState("all");
  const [format, setFormat] = useState("all");
  const [period, setPeriod] = useState("all");
  const [scope, setScope] = useState("all");

  const decks = useMemo(() => new Map(archetypes.map((a) => [a.id, a])), [archetypes]);
  const myDecks = useMemo(
    () => [...new Set(tournaments.map((t) => t.archetype_id))].map((id) => decks.get(id)).filter((d) => !!d),
    [tournaments, decks],
  );
  const formats = useMemo(() => [...new Set(tournaments.map((t) => t.format))], [tournaments]);

  const filtered = useMemo(() => {
    const since = cutoff(period, today);
    return tournaments.filter(
      (t) =>
        (deck === "all" || t.archetype_id === Number(deck)) &&
        (format === "all" || t.format === format) &&
        (!since || t.played_on >= since) &&
        (scope === "all" || t.is_moii),
    );
  }, [tournaments, deck, format, period, scope, today]);

  const stats = useMemo(() => computeStats(filtered, matches), [filtered, matches]);
  const coinTotal = recTotal(stats.coinWon) + recTotal(stats.coinLost);
  const coinRate = coinTotal ? recTotal(stats.coinWon) / coinTotal : null;
  const recent = filtered.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <select
          className="input w-auto"
          aria-label="Filtrar por mi mazo"
          value={deck}
          onChange={(e) => setDeck(e.target.value)}
        >
          <option value="all">Todos mis mazos</option>
          {myDecks.map((d) => (
            <option key={d.id} value={d.id}>
              {deckName(d.pokemon)}
            </option>
          ))}
        </select>
        {formats.length > 1 && (
          <select
            className="input w-auto"
            aria-label="Filtrar por formato"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
          >
            <option value="all">Todos los formatos</option>
            {formats.map((f) => (
              <option key={f} value={f}>
                {FORMATS[f]}
              </option>
            ))}
          </select>
        )}
        {tournaments.some((t) => t.is_moii) && (
          <div className="seg" role="group" aria-label="Tipo de torneo">
            <button type="button" aria-pressed={scope === "all"} onClick={() => setScope("all")}>
              Todos
            </button>
            <button type="button" aria-pressed={scope === "moii"} onClick={() => setScope("moii")}>
              Solo Moii
            </button>
          </div>
        )}
        <div className="seg" role="group" aria-label="Periodo">
          {PERIODS.map((p) => (
            <button key={p.value} type="button" aria-pressed={period === p.value} onClick={() => setPeriod(p.value)}>
              {p.label}
            </button>
          ))}
        </div>
        <span className="ml-auto text-sm text-muted">
          {filtered.length} {filtered.length === 1 ? "torneo" : "torneos"} · {recTotal(stats.overall)} partidas
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Winrate" rec={stats.overall} />
        <StatTile label="Al mejor de 3" rec={stats.bo3} />
        <StatTile label="Al mejor de 1" rec={stats.bo1} />
        <div className="card p-4">
          <div className="text-xs font-medium tracking-wide text-muted uppercase">Moneda ganada</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold tabular-nums">{pct(coinRate)}</span>
            <span className="text-sm text-muted tabular-nums">
              {recTotal(stats.coinWon)} de {coinTotal}
            </span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full bg-accent" style={{ width: `${(coinRate ?? 0) * 100}%` }} />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card lg:col-span-2">
          <h2 className="border-b border-line px-5 py-4 font-semibold">Matchups</h2>
          {stats.matchups.length ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs tracking-wide text-muted uppercase">
                  <th className="px-5 py-2 font-medium">Mazo rival</th>
                  <th className="px-2 py-2 text-right font-medium">Récord</th>
                  <th className="py-2 pr-5 pl-2 text-right font-medium">Winrate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {stats.matchups.map(({ archetypeId, rec }) => {
                  const rate = winRate(rec);
                  return (
                    <tr key={archetypeId ?? "unknown"}>
                      <td className="max-w-0 w-full px-5 py-1.5">
                        <DeckBadge deck={archetypeId ? decks.get(archetypeId) : null} />
                      </td>
                      <td className="px-2 py-1.5 text-right whitespace-nowrap tabular-nums text-muted">
                        {recText(rec)}
                      </td>
                      <td className="py-1.5 pr-5 pl-2">
                        <div className="flex items-center justify-end gap-3">
                          <div className="hidden w-24 sm:block">
                            <RecordBar rec={rec} />
                          </div>
                          <span className={`w-10 text-right font-semibold tabular-nums ${winRateColor(rate)}`}>
                            {pct(rate)}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-muted">No hay partidas con estos filtros.</p>
          )}
        </section>

        <div className="space-y-6">
          <section className="card space-y-4 p-5">
            <h2 className="font-semibold">Moneda y turno</h2>
            <SplitRow label="Ganando la moneda" rec={stats.coinWon} unit="partidas" />
            <SplitRow label="Perdiendo la moneda" rec={stats.coinLost} unit="partidas" />
            <SplitRow label="Yendo primero" rec={stats.first} unit="juegos" />
            <SplitRow label="Yendo segundo" rec={stats.second} unit="juegos" />
          </section>

          <section className="card p-5">
            <h2 className="font-semibold">Mis mazos</h2>
            <ul className="mt-3 space-y-3">
              {stats.decks.map(({ archetypeId, rec, tournaments: count }) => {
                const rate = winRate(rec);
                return (
                  <li key={archetypeId} className="flex items-center gap-3 text-sm">
                    <DeckSprites pokemon={decks.get(archetypeId)?.pokemon ?? []} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate">{deckName(decks.get(archetypeId)?.pokemon)}</div>
                      <div className="text-xs text-muted">
                        {count} {count === 1 ? "torneo" : "torneos"} · {recText(rec)}
                      </div>
                    </div>
                    <span className={`font-semibold tabular-nums ${winRateColor(rate)}`}>{pct(rate)}</span>
                  </li>
                );
              })}
              {!stats.decks.length && <li className="text-sm text-muted">Sin torneos con estos filtros.</li>}
            </ul>
          </section>
        </div>
      </div>

      <section className="card">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-semibold">Últimos torneos</h2>
          <Link href="/torneos" className="text-sm text-muted hover:text-ink">
            Ver todos →
          </Link>
        </div>
        <ul className="divide-y divide-line">
          {recent.map((t) => (
            <li key={t.id}>
              <Link href={`/torneos/${t.id}`} className="flex items-center gap-3 px-5 py-2.5 text-sm hover:bg-surface-2/50">
                <DeckSprites pokemon={decks.get(t.archetype_id)?.pokemon ?? []} />
                <span className="min-w-0 flex-1 truncate">{t.name}</span>
                <span className="hidden text-muted sm:block">{formatDate(t.played_on)}</span>
                <span className="w-14 text-right font-semibold tabular-nums">
                  {recText(tournamentRecord(matches.filter((m) => m.tournament_id === t.id)))}
                </span>
              </Link>
            </li>
          ))}
          {!recent.length && <li className="px-5 py-8 text-center text-sm text-muted">Sin torneos con estos filtros.</li>}
        </ul>
      </section>

      <p className="text-xs text-muted">
        Las estadísticas cuentan solo partidas jugadas: los byes y los empates intencionales no afectan tu winrate.
      </p>
    </div>
  );
}
