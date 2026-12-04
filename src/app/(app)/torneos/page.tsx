import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DeckSprites } from "@/components/sprites";
import { EmptyState, Loading, MoiiBadge, PageHeader, ResultChip } from "@/components/ui";
import { getMyData } from "@/lib/data";
import { CATEGORIES, FORMATS, formatDate } from "@/lib/labels";
import { deckName } from "@/lib/pokemon";
import { recText, tournamentRecord } from "@/lib/stats";
import type { Match } from "@/lib/types";

export const metadata: Metadata = { title: "Torneos" };

async function Content() {
  const { tournaments, matches, archetypes } = await getMyData();
  const decks = new Map(archetypes.map((a) => [a.id, a]));
  const byTournament = new Map<string, Match[]>();
  for (const m of matches) byTournament.set(m.tournament_id, [...(byTournament.get(m.tournament_id) ?? []), m]);

  if (!tournaments.length) {
    return (
      <EmptyState title="Aún no registras torneos">
        <p>Agrega tu primer torneo para empezar a ver tus estadísticas.</p>
        <Link href="/torneos/nuevo" className="btn btn-primary mt-4">
          + Agregar torneo
        </Link>
      </EmptyState>
    );
  }

  return (
    <ul className="grid gap-3">
      {tournaments.map((t) => {
        const rounds = byTournament.get(t.id) ?? [];
        const deck = decks.get(t.archetype_id);
        return (
          <li key={t.id}>
            <Link
              href={`/torneos/${t.id}`}
              className="card flex flex-wrap items-center gap-x-4 gap-y-2 p-4 transition hover:border-muted/60"
            >
              <DeckSprites pokemon={deck?.pokemon ?? []} size={48} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 font-semibold">
                  <span className="truncate">{t.name}</span>
                  {t.is_moii && <MoiiBadge />}
                </div>
                <div className="truncate text-sm text-muted">
                  {[formatDate(t.played_on), CATEGORIES[t.category], FORMATS[t.format], deck && deckName(deck.pokemon)]
                    .filter(Boolean)
                    .join(" · ")}
                </div>
              </div>
              <div className="hidden gap-1 md:flex">
                {rounds.map((m) => (
                  <ResultChip key={m.id} result={m.result} short />
                ))}
              </div>
              <div className="w-20 text-right">
                <div className="text-lg font-semibold tabular-nums">{recText(tournamentRecord(rounds))}</div>
                {t.placement && (
                  <div className="text-xs text-muted">
                    Puesto {t.placement}
                    {t.players ? ` de ${t.players}` : ""}
                  </div>
                )}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function Page() {
  return (
    <>
      <PageHeader title="Mis torneos" subtitle="Tu historial completo, del más reciente al más antiguo." />
      <Suspense fallback={<Loading />}>
        <Content />
      </Suspense>
    </>
  );
}
