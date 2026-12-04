import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeleteTournament } from "@/components/delete-tournament";
import { DeckBadge, DeckSprites } from "@/components/sprites";
import { Loading, MoiiBadge, ResultChip } from "@/components/ui";
import { getArchetypes, getTournament } from "@/lib/data";
import { CATEGORIES, FORMATS, formatDate } from "@/lib/labels";
import { deckName } from "@/lib/pokemon";
import { recText, tournamentRecord } from "@/lib/stats";
import type { Game } from "@/lib/types";

const GAME_STYLE = { W: "bg-win/15 text-win", L: "bg-loss/15 text-loss", T: "bg-tie/15 text-tie" };

function GamePip({ game }: { game: Game }) {
  const turn = game.first === null ? "" : game.first ? " · 1°" : " · 2°";
  return (
    <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${GAME_STYLE[game.result]}`}>
      {game.result}
      {turn}
    </span>
  );
}

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [data, archetypes] = await Promise.all([getTournament(id), getArchetypes()]);
  if (!data) notFound();
  const { tournament: t, matches } = data;
  const decks = new Map(archetypes.map((a) => [a.id, a]));
  const deck = decks.get(t.archetype_id);
  const rec = tournamentRecord(matches);

  const facts = [
    formatDate(t.played_on),
    CATEGORIES[t.category],
    FORMATS[t.format],
    t.location,
    t.players ? `${t.players} jugadores` : null,
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/torneos" className="text-sm text-muted hover:text-ink">
        ← Torneos
      </Link>
      <div className="card flex flex-wrap items-center gap-4 p-5">
        <DeckSprites pokemon={deck?.pokemon ?? []} size={64} />
        <div className="min-w-0 flex-1">
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <span className="truncate">{t.name}</span>
            {t.is_moii && <MoiiBadge />}
          </h1>
          <p className="mt-1 text-sm text-muted">{facts.join(" · ")}</p>
          <p className="mt-1 text-sm">{deckName(deck?.pokemon)}</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-semibold tabular-nums">{recText(rec)}</div>
          {t.placement && <div className="text-sm text-muted">Puesto {t.placement}</div>}
        </div>
      </div>

      {t.notes && <p className="card p-4 text-sm whitespace-pre-wrap text-muted">{t.notes}</p>}

      <ol className="card divide-y divide-line">
        {matches.map((m) => (
          <li key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
            <span className="w-14 text-sm text-muted">
              {m.phase === "top" ? `Top ${m.round}` : `R${m.round}`}
            </span>
            <div className="min-w-0 flex-1 text-sm">
              {m.kind === "bye" ? (
                <span className="text-muted">Bye</span>
              ) : (
                <DeckBadge deck={m.opponent_archetype_id ? decks.get(m.opponent_archetype_id) : null} />
              )}
              {m.opponent_name && <span className="ml-2 text-muted">vs {m.opponent_name}</span>}
            </div>
            <div className="flex items-center gap-1.5">
              {m.kind === "id" && <span className="text-xs text-muted">ID</span>}
              {m.kind === "played" && (
                <>
                  {m.won_coin !== null && (
                    <span
                      title={m.won_coin ? "Ganaste la moneda" : "Perdiste la moneda"}
                      className={`rounded-md border px-1.5 py-0.5 text-[11px] ${
                        m.won_coin ? "border-accent/40 text-accent" : "border-line text-muted"
                      }`}
                    >
                      Moneda {m.won_coin ? "✓" : "✗"}
                    </span>
                  )}
                  <span className="text-[11px] text-muted">Bo{m.best_of}</span>
                  {m.games.map((g, i) => (
                    <GamePip key={i} game={g} />
                  ))}
                </>
              )}
              <ResultChip result={m.result} short />
            </div>
          </li>
        ))}
        {!matches.length && <li className="px-4 py-8 text-center text-sm text-muted">Sin rondas registradas.</li>}
      </ol>

      <div className="flex flex-wrap justify-end gap-2">
        <DeleteTournament id={t.id} />
        <Link href={`/torneos/${t.id}/editar`} className="btn">
          Editar
        </Link>
      </div>
    </div>
  );
}

export default function Page({ params }: PageProps<"/torneos/[id]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Content params={params} />
    </Suspense>
  );
}
