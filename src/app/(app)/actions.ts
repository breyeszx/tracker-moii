"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { CATEGORIES, FORMATS } from "@/lib/labels";
import { resultFromGames } from "@/lib/stats";
import pokemonData from "@/data/pokemon.json";
import type { Game, Result, TournamentInput } from "@/lib/types";

type ActionError = { error: string };

const text = (value: unknown, max: number) => {
  const s = typeof value === "string" ? value.trim().slice(0, max) : "";
  return s || null;
};
const KNOWN_POKEMON = new Set(pokemonData as string[]);
/** Limpia una selección de mazo: hasta 2 Pokémon conocidos y distintos. */
const combo = (value: unknown) =>
  [...new Set(Array.isArray(value) ? value : [])]
    .filter((slug): slug is string => typeof slug === "string" && KNOWN_POKEMON.has(slug))
    .slice(0, 2);
const positiveInt = (value: unknown) =>
  typeof value === "number" && Number.isInteger(value) && value > 0 && value < 100000 ? value : null;

export async function saveTournament(input: TournamentInput): Promise<ActionError> {
  const { supabase, user } = await requireUser();

  const name = text(input.name, 80);
  if (!name) return { error: "Ponle un nombre al torneo." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.played_on ?? "")) return { error: "Indica la fecha del torneo." };
  if (!(input.category in CATEGORIES) || !(input.format in FORMATS)) return { error: "Datos inválidos." };
  const deck = combo(input.deck);
  if (!deck.length) return { error: "Elige al menos un Pokémon de tu mazo." };
  if (!Array.isArray(input.matches) || input.matches.length > 40) return { error: "Demasiadas rondas." };

  // Cada combinación de Pokémon se resuelve una sola vez a su mazo (se crea si no existe).
  const opponents = input.matches.map((m) => (m.kind === "bye" ? [] : combo(m.opponent)));
  const archetypeIds = new Map<string, number>();
  const combos = [deck, ...opponents].filter((c) => c.length);
  for (const c of combos) archetypeIds.set(c.join("+"), 0);
  const resolved = await Promise.all(
    [...archetypeIds.keys()].map(async (key) => {
      const { data, error } = await supabase.rpc("get_or_create_archetype", { p_pokemon: key.split("+") });
      return { key, id: error ? null : (data as number) };
    }),
  );
  for (const { key, id } of resolved) {
    if (!id) return { error: "No se pudo guardar el mazo. Inténtalo de nuevo." };
    archetypeIds.set(key, id);
  }

  const rows = [];
  for (const [i, m] of input.matches.entries()) {
    const kind = m.kind === "bye" || m.kind === "id" ? m.kind : "played";
    const bestOf = m.best_of === 1 ? 1 : 3;
    let games: Game[] = [];
    let result: Result = kind === "bye" ? "W" : "T";
    if (kind === "played") {
      games = (Array.isArray(m.games) ? m.games : [])
        .filter((g) => g && ["W", "L", "T"].includes(g.result))
        .slice(0, bestOf)
        .map((g) => ({ result: g.result, first: typeof g.first === "boolean" ? g.first : null }));
      if (!games.length) return { error: `Ronda ${i + 1}: marca el resultado.` };
      result = resultFromGames(games);
    }
    rows.push({
      user_id: user.id,
      round: i + 1,
      phase: m.phase === "top" ? "top" : "swiss",
      kind,
      best_of: bestOf,
      opponent_name: kind === "bye" ? null : text(m.opponent_name, 60),
      opponent_archetype_id: archetypeIds.get(opponents[i].join("+")) ?? null,
      won_coin: kind === "played" && typeof m.won_coin === "boolean" ? m.won_coin : null,
      result,
      games,
      notes: text(m.notes, 500),
    });
  }

  const tournament = {
    name,
    played_on: input.played_on,
    category: input.category,
    format: input.format,
    location: text(input.location, 80),
    archetype_id: archetypeIds.get(deck.join("+"))!,
    players: positiveInt(input.players),
    placement: positiveInt(input.placement),
    notes: text(input.notes, 2000),
    is_moii: input.is_moii === true,
  };

  let id = input.id;
  if (id) {
    const { data, error } = await supabase
      .from("tournaments")
      .update(tournament)
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error || !data) return { error: "No se pudo guardar el torneo." };
    const { error: delError } = await supabase.from("matches").delete().eq("tournament_id", id);
    if (delError) return { error: "No se pudieron actualizar las rondas." };
  } else {
    const { data, error } = await supabase
      .from("tournaments")
      .insert({ ...tournament, user_id: user.id })
      .select("id")
      .single();
    if (error || !data) return { error: "No se pudo guardar el torneo." };
    id = data.id as string;
  }

  if (rows.length) {
    const { error } = await supabase.from("matches").insert(rows.map((r) => ({ ...r, tournament_id: id })));
    if (error) {
      if (!input.id) await supabase.from("tournaments").delete().eq("id", id);
      return { error: "No se pudieron guardar las rondas. Inténtalo de nuevo." };
    }
  }

  revalidatePath("/", "layout");
  redirect(`/torneos/${id}`);
}

export async function deleteTournament(id: string): Promise<ActionError> {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("tournaments").delete().eq("id", id);
  if (error) return { error: "No se pudo eliminar el torneo." };
  revalidatePath("/", "layout");
  redirect("/torneos");
}

export async function updateProfile(
  _prev: { error?: string; ok?: boolean },
  formData: FormData,
): Promise<{ error?: string; ok?: boolean }> {
  const { supabase, user } = await requireUser();
  const display_name = text(formData.get("display_name"), 40);
  if (!display_name) return { error: "Escribe un nombre." };
  const { error } = await supabase
    .from("profiles")
    .update({ display_name, show_in_ranking: formData.get("show_in_ranking") === "on" })
    .eq("id", user.id);
  if (error) return { error: "No se pudo guardar." };
  revalidatePath("/", "layout");
  return { ok: true };
}
