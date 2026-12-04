export type Result = "W" | "L" | "T";
export type Game = { result: Result; first: boolean | null };

/** Un mazo se identifica por 1 o 2 Pokémon (nombres de sprite de Limitless). */
export type Archetype = { id: number; pokemon: string[] };

export type Tournament = {
  id: string;
  name: string;
  played_on: string;
  category: string;
  format: string;
  location: string | null;
  archetype_id: number;
  players: number | null;
  placement: number | null;
  notes: string | null;
  is_moii: boolean;
};

export type Match = {
  id: string;
  tournament_id: string;
  round: number;
  phase: "swiss" | "top";
  kind: "played" | "bye" | "id";
  best_of: 1 | 3;
  opponent_name: string | null;
  opponent_archetype_id: number | null;
  won_coin: boolean | null;
  result: Result;
  games: Game[];
  notes: string | null;
};

/** En los formularios los mazos viajan como lista de Pokémon; el servidor los resuelve a un id. */
export type MatchInput = Omit<Match, "id" | "tournament_id" | "round" | "result" | "opponent_archetype_id"> & {
  opponent: string[];
};
export type TournamentInput = Omit<Tournament, "id" | "archetype_id"> & {
  id?: string;
  deck: string[];
  matches: MatchInput[];
};

export const TOURNAMENT_COLUMNS =
  "id, name, played_on, category, format, location, archetype_id, players, placement, notes, is_moii";
export const MATCH_COLUMNS =
  "id, tournament_id, round, phase, kind, best_of, opponent_name, opponent_archetype_id, won_coin, result, games, notes";
