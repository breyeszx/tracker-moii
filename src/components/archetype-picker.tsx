"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { createArchetype } from "@/app/(app)/actions";
import { DeckBadge, PokeSprite } from "@/components/sprites";
import pokemonData from "@/data/pokemon.json";
import { pokemonLabel } from "@/lib/pokemon";
import type { Archetype } from "@/lib/types";

const POKEMON = (pokemonData as string[]).map((slug) => {
  const label = pokemonLabel(slug);
  return { slug, label, search: label.toLowerCase() };
});

const norm = (s: string) => s.trim().toLowerCase();

function PokemonSlot({
  value,
  onChange,
  label,
}: {
  value: string | null;
  onChange: (slug: string | null) => void;
  label: string;
}) {
  const [query, setQuery] = useState("");
  const matches = useMemo(() => {
    const q = norm(query);
    if (!q) return [];
    return POKEMON.filter((p) => p.search.includes(q))
      .sort((a, b) => Number(b.search.startsWith(q)) - Number(a.search.startsWith(q)))
      .slice(0, 6);
  }, [query]);

  if (value !== null) {
    return (
      <div className="flex h-10 items-center gap-2 rounded-lg border border-line bg-bg pr-1 pl-1">
        <PokeSprite slug={value} size={32} />
        <span className="min-w-0 flex-1 truncate text-sm">{pokemonLabel(value)}</span>
        <button
          type="button"
          onClick={() => onChange(null)}
          aria-label={`Quitar ${label}`}
          className="grid size-7 cursor-pointer place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-ink"
        >
          ×
        </button>
      </div>
    );
  }
  return (
    <div>
      <input
        className="input"
        placeholder={label}
        aria-label={label}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {matches.length > 0 && (
        <ul className="mt-1 max-h-44 overflow-auto rounded-lg border border-line bg-bg p-1">
          {matches.map((p) => (
            <li key={p.slug}>
              <button
                type="button"
                onClick={() => {
                  onChange(p.slug);
                  setQuery("");
                }}
                className="flex w-full cursor-pointer items-center gap-2 rounded-md px-1 py-0.5 text-left text-sm hover:bg-surface-2"
              >
                <PokeSprite slug={p.slug} size={32} />
                {p.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CreateForm({
  initialName,
  onCreated,
  onCancel,
}: {
  initialName: string;
  onCreated: (a: Archetype) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initialName);
  const [slots, setSlots] = useState<[string | null, string | null]>([null, null]);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const submit = () =>
    startTransition(async () => {
      setError(null);
      const res = await createArchetype(
        name,
        slots.filter((s): s is string => s !== null),
      );
      if ("error" in res) setError(res.error);
      else onCreated(res.archetype);
    });

  return (
    <div className="space-y-3 p-3">
      <div className="text-sm font-semibold">Nuevo mazo</div>
      <input
        className="input"
        placeholder="Nombre, ej. Dragapult ex"
        aria-label="Nombre del mazo"
        value={name}
        maxLength={40}
        autoFocus
        onChange={(e) => setName(e.target.value)}
      />
      <div className="grid gap-2 sm:grid-cols-2">
        <PokemonSlot label="Pokémon principal" value={slots[0]} onChange={(slug) => setSlots([slug, slots[1]])} />
        <PokemonSlot label="Segundo (opcional)" value={slots[1]} onChange={(slug) => setSlots([slots[0], slug])} />
      </div>
      {error && <p className="text-xs text-loss">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" className="btn btn-sm" onClick={onCancel}>
          Volver
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={pending || name.trim().length < 2}
          onClick={submit}
        >
          {pending ? "Creando…" : "Crear mazo"}
        </button>
      </div>
    </div>
  );
}

export function ArchetypePicker({
  archetypes,
  value,
  onChange,
  onCreated,
  placeholder = "Elegir mazo",
  allowClear = false,
}: {
  archetypes: Archetype[];
  value: number | null;
  onChange: (id: number | null) => void;
  onCreated: (a: Archetype) => void;
  placeholder?: string;
  allowClear?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [query, setQuery] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const selected = archetypes.find((a) => a.id === value) ?? null;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = norm(query);
    return q ? archetypes.filter((a) => a.name.toLowerCase().includes(q)) : archetypes;
  }, [archetypes, query]);
  const exact = archetypes.some((a) => norm(a.name) === norm(query));

  const pick = (id: number | null) => {
    onChange(id);
    setOpen(false);
    setCreating(false);
    setQuery("");
  };

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          setCreating(false);
        }}
        className="input flex cursor-pointer items-center justify-between gap-2 pl-1 text-left"
      >
        {selected ? (
          <DeckBadge deck={selected} size={32} />
        ) : (
          <span className="pl-2 text-muted/70">{placeholder}</span>
        )}
        <span aria-hidden className="text-xs text-muted">
          ▾
        </span>
      </button>

      {open && (
        <div className="absolute top-full right-0 left-0 z-20 mt-1 min-w-64 overflow-hidden rounded-xl border border-line bg-surface shadow-2xl shadow-black/50">
          {creating ? (
            <CreateForm
              initialName={query.trim()}
              onCancel={() => setCreating(false)}
              onCreated={(a) => {
                onCreated(a);
                pick(a.id);
              }}
            />
          ) : (
            <>
              <div className="border-b border-line p-2">
                <input
                  className="input"
                  placeholder="Buscar mazo…"
                  aria-label="Buscar mazo"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <ul role="listbox" className="max-h-60 overflow-auto p-1">
                {allowClear && value !== null && (
                  <li>
                    <button
                      type="button"
                      onClick={() => pick(null)}
                      className="w-full cursor-pointer rounded-md px-3 py-2 text-left text-sm text-muted hover:bg-surface-2"
                    >
                      Quitar selección
                    </button>
                  </li>
                )}
                {filtered.map((a) => (
                  <li key={a.id} role="option" aria-selected={a.id === value}>
                    <button
                      type="button"
                      onClick={() => pick(a.id)}
                      className={`flex w-full cursor-pointer items-center rounded-md px-1 py-0.5 text-left text-sm hover:bg-surface-2 ${
                        a.id === value ? "bg-surface-2" : ""
                      }`}
                    >
                      <DeckBadge deck={a} size={32} />
                    </button>
                  </li>
                ))}
                {!filtered.length && <li className="px-3 py-2 text-sm text-muted">Sin resultados.</li>}
              </ul>
              {!exact && (
                <button
                  type="button"
                  onClick={() => setCreating(true)}
                  className="w-full cursor-pointer border-t border-line px-3 py-2.5 text-left text-sm font-medium text-accent hover:bg-surface-2"
                >
                  + Crear mazo{query.trim() ? ` «${query.trim()}»` : " nuevo"}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
