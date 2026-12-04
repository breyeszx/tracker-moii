import type { Game, Match, Result, Tournament } from "@/lib/types";

export type Rec = { w: number; l: number; t: number };

export const emptyRec = (): Rec => ({ w: 0, l: 0, t: 0 });
export const recTotal = (r: Rec) => r.w + r.l + r.t;
export const winRate = (r: Rec) => (recTotal(r) ? r.w / recTotal(r) : null);
export const recText = (r: Rec) => (r.t ? `${r.w}-${r.l}-${r.t}` : `${r.w}-${r.l}`);

function add(r: Rec, result: Result) {
  if (result === "W") r.w++;
  else if (result === "L") r.l++;
  else r.t++;
}

/** Resultado de la partida a partir de sus juegos (más victorias que derrotas = gana). */
export function resultFromGames(games: Game[]): Result {
  const w = games.filter((g) => g.result === "W").length;
  const l = games.filter((g) => g.result === "L").length;
  return w > l ? "W" : l > w ? "L" : "T";
}

/** Récord oficial del torneo: byes cuentan como victoria e ID como empate. */
export function tournamentRecord(matches: Match[]): Rec {
  const rec = emptyRec();
  for (const m of matches) add(rec, m.result);
  return rec;
}

export type Stats = ReturnType<typeof computeStats>;

/** Estadísticas sobre partidas jugadas (excluye byes y empates intencionales). */
export function computeStats(tournaments: Tournament[], matches: Match[]) {
  const byId = new Map(tournaments.map((t) => [t.id, t]));
  const overall = emptyRec();
  const bo1 = emptyRec();
  const bo3 = emptyRec();
  const coinWon = emptyRec();
  const coinLost = emptyRec();
  const first = emptyRec();
  const second = emptyRec();
  const matchups = new Map<number | null, Rec>();
  const decks = new Map<number, { rec: Rec; tournaments: number }>();

  for (const t of tournaments) {
    const d = decks.get(t.archetype_id) ?? { rec: emptyRec(), tournaments: 0 };
    d.tournaments++;
    decks.set(t.archetype_id, d);
  }

  for (const m of matches) {
    const t = byId.get(m.tournament_id);
    if (!t || m.kind !== "played") continue;
    add(overall, m.result);
    add(m.best_of === 1 ? bo1 : bo3, m.result);
    if (m.won_coin === true) add(coinWon, m.result);
    if (m.won_coin === false) add(coinLost, m.result);
    for (const g of m.games) {
      if (g.first === true) add(first, g.result);
      if (g.first === false) add(second, g.result);
    }
    const mu = matchups.get(m.opponent_archetype_id) ?? emptyRec();
    add(mu, m.result);
    matchups.set(m.opponent_archetype_id, mu);
    add(decks.get(t.archetype_id)!.rec, m.result);
  }

  return {
    overall,
    bo1,
    bo3,
    coinWon,
    coinLost,
    first,
    second,
    matchups: [...matchups.entries()]
      .map(([archetypeId, rec]) => ({ archetypeId, rec }))
      .sort((a, b) => recTotal(b.rec) - recTotal(a.rec)),
    decks: [...decks.entries()]
      .map(([archetypeId, d]) => ({ archetypeId, ...d }))
      .sort((a, b) => b.tournaments - a.tournaments || recTotal(b.rec) - recTotal(a.rec)),
  };
}
