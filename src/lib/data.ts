import "server-only";
import { requireUser } from "@/lib/auth";
import {
  MATCH_COLUMNS,
  TOURNAMENT_COLUMNS,
  type Archetype,
  type Match,
  type Tournament,
} from "@/lib/types";

function unwrap<T>(res: { data: unknown; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

export async function getArchetypes() {
  const { supabase } = await requireUser();
  return unwrap<Archetype[]>(await supabase.from("archetypes").select("id, pokemon").order("id"));
}

/** Todos los torneos y partidas del usuario (RLS limita a los propios). */
export async function getMyData() {
  const { supabase } = await requireUser();
  const [tournaments, matches, archetypes] = await Promise.all([
    supabase
      .from("tournaments")
      .select(TOURNAMENT_COLUMNS)
      .order("played_on", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase.from("matches").select(MATCH_COLUMNS).order("round"),
    getArchetypes(),
  ]);
  return {
    tournaments: unwrap<Tournament[]>(tournaments),
    matches: unwrap<Match[]>(matches),
    archetypes,
  };
}

export async function getTournament(id: string) {
  const { supabase } = await requireUser();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [tournament, matches] = await Promise.all([
    supabase.from("tournaments").select(TOURNAMENT_COLUMNS).eq("id", id).maybeSingle(),
    supabase.from("matches").select(MATCH_COLUMNS).eq("tournament_id", id).order("round"),
  ]);
  const t = unwrap<Tournament | null>(tournament);
  return t ? { tournament: t, matches: unwrap<Match[]>(matches) } : null;
}

/** Mazos que el usuario más ha jugado y enfrentado, para ofrecerlos como atajos en el formulario. */
export async function getDeckSuggestions() {
  const { supabase } = await requireUser();
  const [mine, rivals, archetypes] = await Promise.all([
    supabase.from("tournaments").select("archetype_id").order("played_on", { ascending: false }).limit(30),
    supabase
      .from("matches")
      .select("opponent_archetype_id")
      .not("opponent_archetype_id", "is", null)
      .order("created_at", { ascending: false })
      .limit(150),
    getArchetypes(),
  ]);
  const byId = new Map(archetypes.map((a) => [a.id, a.pokemon]));
  const top = (ids: number[], max: number) => {
    const count = new Map<number, number>();
    for (const id of ids) count.set(id, (count.get(id) ?? 0) + 1);
    return [...count.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => byId.get(id) ?? [])
      .filter((p) => p.length)
      .slice(0, max);
  };
  return {
    mine: top(unwrap<{ archetype_id: number }[]>(mine).map((r) => r.archetype_id), 5),
    rivals: top(unwrap<{ opponent_archetype_id: number }[]>(rivals).map((r) => r.opponent_archetype_id), 8),
  };
}
