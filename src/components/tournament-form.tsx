"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { saveTournament } from "@/app/(app)/actions";
import { ArchetypePicker } from "@/components/archetype-picker";
import { ResultChip } from "@/components/ui";
import { CATEGORIES, FORMATS } from "@/lib/labels";
import { resultFromGames } from "@/lib/stats";
import type { Archetype, Game, Match, Result, Tournament } from "@/lib/types";

type DraftGame = { result: Result | null; first: boolean | null };
type DraftMatch = {
  key: number;
  phase: Match["phase"];
  kind: Match["kind"];
  best_of: 1 | 3;
  opponent_name: string;
  opponent_archetype_id: number | null;
  won_coin: boolean | null;
  games: [DraftGame, DraftGame, DraftGame];
  notes: string;
};

let nextKey = 1;
const emptyGame = (): DraftGame => ({ result: null, first: null });

function newMatch(bestOf: 1 | 3, phase: Match["phase"] = "swiss"): DraftMatch {
  return {
    key: nextKey++,
    phase,
    kind: "played",
    best_of: bestOf,
    opponent_name: "",
    opponent_archetype_id: null,
    won_coin: null,
    games: [emptyGame(), emptyGame(), emptyGame()],
    notes: "",
  };
}

function toDraft(m: Match): DraftMatch {
  const games = [0, 1, 2].map((i) => m.games[i] ?? emptyGame()) as DraftMatch["games"];
  return {
    key: nextKey++,
    phase: m.phase,
    kind: m.kind,
    best_of: m.best_of,
    opponent_name: m.opponent_name ?? "",
    opponent_archetype_id: m.opponent_archetype_id,
    won_coin: m.won_coin,
    games,
    notes: m.notes ?? "",
  };
}

const playedGames = (m: DraftMatch) =>
  m.games.slice(0, m.best_of).filter((g): g is Game => g.result !== null);

function Seg<T extends string | number | boolean>({
  value,
  options,
  onChange,
  label,
}: {
  value: T | null;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const GAME_RESULT_STYLE: Record<Result, string> = {
  W: "border-win/50 bg-win/15 text-win",
  L: "border-loss/50 bg-loss/15 text-loss",
  T: "border-tie/50 bg-tie/15 text-tie",
};

function GameRow({
  index,
  game,
  allowTie,
  optional,
  onChange,
}: {
  index: number;
  game: DraftGame;
  allowTie: boolean;
  optional: boolean;
  onChange: (game: DraftGame) => void;
}) {
  const results: { value: Result; label: string }[] = [
    { value: "W", label: "Gané" },
    { value: "L", label: "Perdí" },
    ...(allowTie ? [{ value: "T" as Result, label: "Empate" }] : []),
  ];
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span className="w-24 text-sm text-muted">
        Juego {index + 1}
        {optional && <span className="block text-[11px] leading-tight">si se jugó</span>}
      </span>
      <div className="flex gap-1.5" role="group" aria-label={`Resultado del juego ${index + 1}`}>
        {results.map((r) => {
          const active = game.result === r.value;
          return (
            <button
              key={r.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ ...game, result: active ? null : r.value })}
              className={`h-8 cursor-pointer rounded-lg border px-3 text-xs font-semibold transition ${
                active ? GAME_RESULT_STYLE[r.value] : "border-line text-muted hover:text-ink"
              }`}
            >
              {r.label}
            </button>
          );
        })}
      </div>
      <Seg
        label={`Turno en el juego ${index + 1}`}
        value={game.first}
        onChange={(first) => onChange({ ...game, first: game.first === first ? null : first })}
        options={[
          { value: true, label: "Fui 1°" },
          { value: false, label: "Fui 2°" },
        ]}
      />
    </div>
  );
}

function RoundCard({
  number,
  match,
  archetypes,
  onChange,
  onRemove,
  onArchetypeCreated,
}: {
  number: number;
  match: DraftMatch;
  archetypes: Archetype[];
  onChange: (patch: Partial<DraftMatch>) => void;
  onRemove: () => void;
  onArchetypeCreated: (a: Archetype) => void;
}) {
  const games = playedGames(match);
  const result: Result | null =
    match.kind === "bye" ? "W" : match.kind === "id" ? "T" : games.length ? resultFromGames(games) : null;
  const setGame = (i: number, game: DraftGame) => {
    const next = [...match.games] as DraftMatch["games"];
    next[i] = game;
    onChange({ games: next });
  };

  return (
    <fieldset className="card p-4">
      <legend className="sr-only">Ronda {number}</legend>
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-auto flex items-center gap-2 font-semibold">
          Ronda {number}
          {result ? <ResultChip result={result} /> : <span className="text-xs font-normal text-muted">Sin resultado</span>}
        </span>
        <Seg
          label="Fase"
          value={match.phase}
          onChange={(phase) => onChange({ phase })}
          options={[
            { value: "swiss", label: "Suizo" },
            { value: "top", label: "Top cut" },
          ]}
        />
        <Seg
          label="Tipo de ronda"
          value={match.kind}
          onChange={(kind) => onChange({ kind })}
          options={[
            { value: "played", label: "Jugada" },
            { value: "id", label: "ID" },
            { value: "bye", label: "Bye" },
          ]}
        />
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Eliminar ronda ${number}`}
          className="grid size-8 cursor-pointer place-items-center rounded-lg text-muted hover:bg-loss/10 hover:text-loss"
        >
          ✕
        </button>
      </div>

      {match.kind === "bye" && <p className="mt-3 text-sm text-muted">Bye: cuenta como victoria en el récord del torneo.</p>}

      {match.kind !== "bye" && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <span className="label">Mazo rival</span>
            <ArchetypePicker
              archetypes={archetypes}
              value={match.opponent_archetype_id}
              onChange={(id) => onChange({ opponent_archetype_id: id })}
              onCreated={onArchetypeCreated}
              placeholder="¿Contra qué jugaste?"
              allowClear
            />
          </div>
          <label>
            <span className="label">Rival (opcional)</span>
            <input
              className="input"
              maxLength={60}
              value={match.opponent_name}
              onChange={(e) => onChange({ opponent_name: e.target.value })}
              placeholder="Nombre del rival"
            />
          </label>
        </div>
      )}

      {match.kind === "id" && (
        <p className="mt-3 text-sm text-muted">Empate intencional: cuenta como empate, pero no entra en tus estadísticas de matchups.</p>
      )}

      {match.kind === "played" && (
        <div className="mt-4 space-y-3 border-t border-line pt-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="w-24 text-sm text-muted">Formato</span>
            <Seg
              label="Formato de la partida"
              value={match.best_of}
              onChange={(best_of) => onChange({ best_of })}
              options={[
                { value: 1, label: "Bo1" },
                { value: 3, label: "Bo3" },
              ]}
            />
            <span className="text-sm text-muted sm:ml-3">Moneda</span>
            <Seg
              label="Lanzamiento de moneda"
              value={match.won_coin}
              onChange={(won) => onChange({ won_coin: match.won_coin === won ? null : won })}
              options={[
                { value: true, label: "La gané" },
                { value: false, label: "La perdí" },
              ]}
            />
          </div>
          {match.games.slice(0, match.best_of).map((game, i) => (
            <GameRow
              key={i}
              index={i}
              game={game}
              allowTie={match.best_of === 1}
              optional={i === 2}
              onChange={(g) => setGame(i, g)}
            />
          ))}
        </div>
      )}
    </fieldset>
  );
}

export function TournamentForm({
  archetypes: initialArchetypes,
  tournament,
  matches: initialMatches,
  today,
}: {
  archetypes: Archetype[];
  tournament?: Tournament;
  matches?: Match[];
  today: string;
}) {
  const [archetypes, setArchetypes] = useState(initialArchetypes);
  const [name, setName] = useState(tournament?.name ?? "");
  const [playedOn, setPlayedOn] = useState(tournament?.played_on ?? today);
  const [category, setCategory] = useState(tournament?.category ?? "challenge");
  const [format, setFormat] = useState(tournament?.format ?? "standard");
  const [location, setLocation] = useState(tournament?.location ?? "");
  const [deck, setDeck] = useState<number | null>(tournament?.archetype_id ?? null);
  const [players, setPlayers] = useState(tournament?.players?.toString() ?? "");
  const [placement, setPlacement] = useState(tournament?.placement?.toString() ?? "");
  const [notes, setNotes] = useState(tournament?.notes ?? "");
  const [isMoii, setIsMoii] = useState(tournament?.is_moii ?? false);
  const [defaultBestOf, setDefaultBestOf] = useState<1 | 3>(initialMatches?.at(-1)?.best_of ?? 3);
  const [matches, setMatches] = useState<DraftMatch[]>(() =>
    initialMatches?.length ? initialMatches.map(toDraft) : [newMatch(3)],
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const addArchetype = (a: Archetype) =>
    setArchetypes((list) =>
      list.some((x) => x.id === a.id) ? list : [...list, a].sort((x, y) => x.name.localeCompare(y.name)),
    );
  const patchMatch = (key: number, patch: Partial<DraftMatch>) =>
    setMatches((list) => list.map((m) => (m.key === key ? { ...m, ...patch } : m)));
  const changeDefaultBestOf = (bestOf: 1 | 3) => {
    setDefaultBestOf(bestOf);
    setMatches((list) => list.map((m) => ({ ...m, best_of: bestOf })));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!deck) return setError("Elige el mazo que jugaste.");
    const missing = matches.findIndex((m) => m.kind === "played" && !playedGames(m).length);
    if (missing >= 0) return setError(`Ronda ${missing + 1}: marca el resultado o elimínala.`);

    startTransition(async () => {
      const res = await saveTournament({
        id: tournament?.id,
        name,
        played_on: playedOn,
        category,
        format,
        location,
        archetype_id: deck,
        players: Number.parseInt(players) || null,
        placement: Number.parseInt(placement) || null,
        notes,
        is_moii: isMoii,
        matches: matches.map((m) => ({
          phase: m.phase,
          kind: m.kind,
          best_of: m.best_of,
          opponent_name: m.opponent_name,
          opponent_archetype_id: m.opponent_archetype_id,
          won_coin: m.won_coin,
          games: playedGames(m),
          notes: m.notes,
        })),
      });
      if (res?.error) setError(res.error);
    });
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-3xl space-y-8">
      <section className="card grid gap-4 p-5 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className="label">Nombre del torneo</span>
          <input
            className="input"
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="League Cup Santiago"
          />
        </label>
        <div className="sm:col-span-2">
          <span className="label">Mi mazo</span>
          <ArchetypePicker
            archetypes={archetypes}
            value={deck}
            onChange={setDeck}
            onCreated={addArchetype}
            placeholder="¿Qué mazo jugaste?"
          />
        </div>
        <label>
          <span className="label">Fecha</span>
          <input
            className="input"
            type="date"
            required
            value={playedOn}
            onChange={(e) => setPlayedOn(e.target.value)}
          />
        </label>
        <label>
          <span className="label">Tipo de torneo</span>
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
            {Object.entries(CATEGORIES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">Formato</span>
          <select className="input" value={format} onChange={(e) => setFormat(e.target.value)}>
            {Object.entries(FORMATS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">Lugar (opcional)</span>
          <input
            className="input"
            maxLength={80}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Tienda o ciudad"
          />
        </label>
        <label>
          <span className="label">Jugadores (opcional)</span>
          <input
            className="input"
            type="number"
            min={1}
            inputMode="numeric"
            value={players}
            onChange={(e) => setPlayers(e.target.value)}
            placeholder="32"
          />
        </label>
        <label>
          <span className="label">Mi puesto final (opcional)</span>
          <input
            className="input"
            type="number"
            min={1}
            inputMode="numeric"
            value={placement}
            onChange={(e) => setPlacement(e.target.value)}
            placeholder="5"
          />
        </label>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-bg p-3 text-sm sm:col-span-2">
          <input
            type="checkbox"
            checked={isMoii}
            onChange={(e) => setIsMoii(e.target.checked)}
            className="mt-0.5 size-4 accent-(--color-accent)"
          />
          <span>
            Es un torneo de Moii
            <span className="block text-muted">
              {isMoii
                ? "Cuenta para el ranking y el meta globales."
                : "Queda solo en tu dashboard; no aparece en la tabla global."}
            </span>
          </span>
        </label>
        <label className="sm:col-span-2">
          <span className="label">Notas (opcional)</span>
          <textarea
            className="input"
            rows={2}
            maxLength={2000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Cambios a la lista, aprendizajes…"
          />
        </label>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Rondas</h2>
          <div className="flex items-center gap-2 text-sm text-muted">
            Todas las rondas
            <Seg
              label="Formato de todas las rondas"
              value={defaultBestOf}
              onChange={changeDefaultBestOf}
              options={[
                { value: 1, label: "Bo1" },
                { value: 3, label: "Bo3" },
              ]}
            />
          </div>
        </div>
        {matches.map((m, i) => (
          <RoundCard
            key={m.key}
            number={i + 1}
            match={m}
            archetypes={archetypes}
            onChange={(patch) => patchMatch(m.key, patch)}
            onRemove={() => setMatches((list) => list.filter((x) => x.key !== m.key))}
            onArchetypeCreated={addArchetype}
          />
        ))}
        <button
          type="button"
          className="btn w-full border-dashed"
          onClick={() => setMatches((list) => [...list, newMatch(defaultBestOf, list.at(-1)?.phase)])}
        >
          + Agregar ronda
        </button>
      </section>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-end gap-3 border-t border-line bg-bg/90 px-4 py-3 backdrop-blur">
        {error && (
          <p role="alert" className="mr-auto text-sm text-loss">
            {error}
          </p>
        )}
        <Link href={tournament ? `/torneos/${tournament.id}` : "/torneos"} className="btn">
          Cancelar
        </Link>
        <button className="btn btn-primary" disabled={pending}>
          {pending ? "Guardando…" : tournament ? "Guardar cambios" : "Guardar torneo"}
        </button>
      </div>
    </form>
  );
}
