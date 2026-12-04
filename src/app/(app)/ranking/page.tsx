import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { DeckBadge, DeckSprites } from "@/components/sprites";
import { EmptyState, Loading, PageHeader, RecordBar, winRateColor } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getArchetypes } from "@/lib/data";
import { FORMATS, pct } from "@/lib/labels";
import { deckName } from "@/lib/pokemon";
import { recText, winRate, type Rec } from "@/lib/stats";

export const metadata: Metadata = { title: "Ranking" };

const MIN_MATCHES = 10;

type RankingRow = {
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  tournaments: number;
  matches: number;
  wins: number;
  losses: number;
  ties: number;
  coin_wins: number;
  coin_total: number;
  top_archetype_id: number | null;
};
type MetaRow = {
  archetype_id: number;
  players: number;
  tournaments: number;
  matches: number;
  wins: number;
  losses: number;
  ties: number;
  faced: number;
};

const rec = (r: { wins: number; losses: number; ties: number }): Rec => ({ w: r.wins, l: r.losses, t: r.ties });

type Search = { vista?: string; formato?: string };

function Tabs({ view, format }: { view: string; format: string }) {
  const href = (next: Search) => {
    const q = new URLSearchParams();
    const merged = { vista: view, formato: format, ...next };
    if (merged.vista !== "jugadores") q.set("vista", merged.vista);
    if (merged.formato !== "all") q.set("formato", merged.formato);
    const s = q.toString();
    return s ? `/ranking?${s}` : "/ranking";
  };
  const tab = (active: boolean) =>
    `rounded-md px-3 py-1.5 text-xs font-medium transition ${active ? "bg-surface-2 text-ink shadow-sm" : "text-muted hover:text-ink"}`;
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <div className="inline-flex rounded-lg border border-line bg-bg p-0.5">
        <Link href={href({ vista: "jugadores" })} className={tab(view === "jugadores")}>
          Jugadores
        </Link>
        <Link href={href({ vista: "meta" })} className={tab(view === "meta")}>
          Meta
        </Link>
      </div>
      <div className="inline-flex rounded-lg border border-line bg-bg p-0.5">
        <Link href={href({ formato: "all" })} className={tab(format === "all")}>
          Todos
        </Link>
        {Object.entries(FORMATS).map(([value, label]) => (
          <Link key={value} href={href({ formato: value })} className={tab(format === value)}>
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}

async function Content({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const view = sp.vista === "meta" ? "meta" : "jugadores";
  const format = sp.formato && sp.formato in FORMATS ? sp.formato : "all";
  const args = { p_format: format === "all" ? null : format };

  const { supabase, user } = await requireUser();
  const archetypes = await getArchetypes();
  const decks = new Map(archetypes.map((a) => [a.id, a]));

  if (view === "meta") {
    const { data, error } = await supabase.rpc("get_meta", args);
    if (error) throw new Error(error.message);
    const rows = (data as MetaRow[]).sort((a, b) => b.faced + b.tournaments - (a.faced + a.tournaments));
    return (
      <>
        <Tabs view={view} format={format} />
        {rows.length ? (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs tracking-wide text-muted uppercase">
                  <th className="px-5 py-3 font-medium">Mazo</th>
                  <th className="px-3 py-3 text-right font-medium" title="Veces que alguien lo enfrentó">
                    Enfrentado
                  </th>
                  <th className="px-3 py-3 text-right font-medium" title="Torneos en que alguien lo jugó">
                    Jugado
                  </th>
                  <th className="px-3 py-3 text-right font-medium">Récord</th>
                  <th className="py-3 pr-5 pl-3 text-right font-medium">Winrate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => {
                  const rate = winRate(rec(r));
                  return (
                    <tr key={r.archetype_id}>
                      <td className="px-5 py-1.5">
                        <DeckBadge deck={decks.get(r.archetype_id)} />
                      </td>
                      <td className="px-3 py-1.5 text-right tabular-nums">{r.faced}</td>
                      <td className="px-3 py-1.5 text-right tabular-nums">
                        {r.tournaments}
                        <span className="ml-1 text-xs text-muted">
                          ({r.players} {r.players === 1 ? "jugador" : "jugadores"})
                        </span>
                      </td>
                      <td className="px-3 py-1.5 text-right tabular-nums text-muted">
                        {r.matches ? recText(rec(r)) : "—"}
                      </td>
                      <td className={`py-1.5 pr-5 pl-3 text-right font-semibold tabular-nums ${winRateColor(rate)}`}>
                        {pct(rate)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="Todavía no hay datos del meta">Aparecerán cuando se registren torneos de Moii.</EmptyState>
        )}
      </>
    );
  }

  const { data, error } = await supabase.rpc("get_ranking", args);
  if (error) throw new Error(error.message);
  const score = (r: RankingRow) => winRate(rec(r)) ?? -1;
  const rows = (data as RankingRow[]).sort(
    (a, b) =>
      Number(b.matches >= MIN_MATCHES) - Number(a.matches >= MIN_MATCHES) ||
      score(b) - score(a) ||
      b.matches - a.matches,
  );

  return (
    <>
      <Tabs view={view} format={format} />
      {rows.length ? (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs tracking-wide text-muted uppercase">
                <th className="py-3 pr-2 pl-5 font-medium">#</th>
                <th className="px-3 py-3 font-medium">Jugador</th>
                <th className="px-3 py-3 font-medium">Mazo favorito</th>
                <th className="px-3 py-3 text-right font-medium">Torneos</th>
                <th className="px-3 py-3 text-right font-medium">Récord</th>
                <th className="px-3 py-3 text-right font-medium">Moneda</th>
                <th className="py-3 pr-5 pl-3 text-right font-medium">Winrate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r, i) => {
                const record = rec(r);
                const rate = winRate(record);
                const qualified = r.matches >= MIN_MATCHES;
                const me = r.user_id === user.id;
                return (
                  <tr key={r.user_id} className={me ? "bg-accent/5" : ""}>
                    <td className="py-2 pr-2 pl-5 tabular-nums text-muted">{qualified ? i + 1 : "—"}</td>
                    <td className="px-3 py-2">
                      <span className="flex items-center gap-2">
                        <Avatar name={r.display_name} url={r.avatar_url} />
                        <span className="max-w-40 truncate font-medium">{r.display_name}</span>
                        {me && (
                          <span className="rounded-md bg-accent/15 px-1.5 py-0.5 text-[11px] font-semibold text-accent">
                            Tú
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <span className="flex items-center gap-2" title={deckName(decks.get(r.top_archetype_id ?? 0)?.pokemon)}>
                        <DeckSprites pokemon={decks.get(r.top_archetype_id ?? 0)?.pokemon ?? []} />
                        <span className="hidden max-w-36 truncate text-muted lg:block">
                          {deckName(decks.get(r.top_archetype_id ?? 0)?.pokemon)}
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{r.tournaments}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-muted">{recText(record)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-muted">
                      {pct(r.coin_total ? r.coin_wins / r.coin_total : null)}
                    </td>
                    <td className="py-2 pr-5 pl-3">
                      <div className="flex items-center justify-end gap-3">
                        <div className="hidden w-20 md:block">
                          <RecordBar rec={record} />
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
        </div>
      ) : (
        <EmptyState title="Aún no hay jugadores en el ranking">Registra un torneo de Moii para aparecer aquí.</EmptyState>
      )}
      <p className="mt-3 text-xs text-muted">
        Ordenado por winrate entre quienes tienen al menos {MIN_MATCHES} partidas jugadas; el resto aparece sin
        puesto. Solo cuentan los torneos de Moii, sin byes ni empates intencionales.
      </p>
    </>
  );
}

export default function Page({ searchParams }: PageProps<"/ranking">) {
  return (
    <>
      <PageHeader title="Ranking" subtitle="Compárate con el resto en los torneos de Moii y mira qué se está jugando." />
      <Suspense fallback={<Loading />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </>
  );
}
