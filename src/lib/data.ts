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
  return unwrap<Archetype[]>(await supabase.from("archetypes").select("id, name, pokemon").order("name"));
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
