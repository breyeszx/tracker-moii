"use client";

import { useMemo, useState } from "react";
import { DeckSprites, PokeSprite } from "@/components/sprites";
import pokemonData from "@/data/pokemon.json";
import { deckName, pokemonLabel } from "@/lib/pokemon";

/** Selección de mazo: Pokémon principal y, opcionalmente, un segundo. */
export type Pair = [string | null, string | null];

export const pairToList = (pair: Pair) => pair.filter((s): s is string => s !== null);
export const listToPair = (list: string[] | undefined): Pair => [list?.[0] ?? null, list?.[1] ?? null];

const POKEMON = (pokemonData as string[]).map((slug) => {
  const label = pokemonLabel(slug);
  return { slug, label, search: label.toLowerCase() };
});

function PokemonSlot({
  value,
  onChange,
  label,
  exclude,
}: {
  value: string | null;
  onChange: (slug: string | null) => void;
  label: string;
  exclude: string | null;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return POKEMON.filter((p) => p.slug !== exclude && p.search.includes(q))
      .sort((a, b) => Number(b.search.startsWith(q)) - Number(a.search.startsWith(q)))
      .slice(0, 7);
  }, [query, exclude]);

  const pick = (slug: string) => {
    onChange(slug);
    setQuery("");
  };

  if (value !== null) {
    return (
      <div className="flex h-11 items-center gap-2 rounded-lg border border-line bg-bg pr-1 pl-1.5">
        <PokeSprite slug={value} size={36} />
        <span className="min-w-0 flex-1 truncate text-sm">{pokemonLabel(value)}</span>
        <button
          type="button"
          onClick={() => onChange(null)}
          aria-label={`Quitar ${pokemonLabel(value)}`}
          className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-ink"
        >
          ×
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <input
        className="input h-11"
        placeholder={label}
        aria-label={label}
        autoComplete="off"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onBlur={() => setQuery("")}
        onKeyDown={(e) => {
          if (!matches.length) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            const step = e.key === "ArrowDown" ? 1 : -1;
            setActive((active + step + matches.length) % matches.length);
          } else if (e.key === "Enter") {
            e.preventDefault();
            pick(matches[active].slug);
          } else if (e.key === "Escape") {
            setQuery("");
          }
        }}
      />
      {query.trim() && (
        <ul
          role="listbox"
          className="absolute top-full right-0 left-0 z-20 mt-1 overflow-hidden rounded-lg border border-line bg-surface p-1 shadow-2xl shadow-black/50"
        >
          {matches.map((p, i) => (
            <li key={p.slug} role="option" aria-selected={i === active}>
              <button
                type="button"
                // mousedown en vez de click: se ejecuta antes del blur que cierra la lista
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(p.slug);
                }}
                onMouseEnter={() => setActive(i)}
                className={`flex w-full cursor-pointer items-center gap-2 rounded-md px-1.5 py-0.5 text-left text-sm ${
                  i === active ? "bg-surface-2" : ""
                }`}
              >
                <PokeSprite slug={p.slug} size={36} />
                <span className="truncate">{p.label}</span>
              </button>
            </li>
          ))}
          {!matches.length && <li className="px-3 py-2 text-sm text-muted">Sin resultados.</li>}
        </ul>
      )}
    </div>
  );
}

export function DeckPicker({
  value,
  onChange,
  suggestions = [],
}: {
  value: Pair;
  onChange: (pair: Pair) => void;
  suggestions?: string[][];
}) {
  return (
    <div className="space-y-2">
      <div className="grid gap-2 sm:grid-cols-2">
        <PokemonSlot
          label="Pokémon principal"
          value={value[0]}
          exclude={value[1]}
          onChange={(slug) => onChange([slug, value[1]])}
        />
        <PokemonSlot
          label="Segundo Pokémon (opcional)"
          value={value[1]}
          exclude={value[0]}
          onChange={(slug) => onChange([value[0], slug])}
        />
      </div>
      {!value[0] && !value[1] && suggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted">Recientes</span>
          {suggestions.map((pokemon) => (
            <button
              key={pokemon.join("+")}
              type="button"
              title={deckName(pokemon)}
              aria-label={deckName(pokemon)}
              onClick={() => onChange(listToPair(pokemon))}
              className="cursor-pointer rounded-lg border border-line bg-bg px-1.5 transition hover:border-muted/60"
            >
              <DeckSprites pokemon={pokemon} size={32} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
