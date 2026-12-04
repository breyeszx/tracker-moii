import { deckName, spriteUrl } from "@/lib/pokemon";
import type { Archetype } from "@/lib/types";

/**
 * Los sprites de Limitless vienen recortados y en tamaños distintos (≈20–45 px):
 * se escalan todos por el mismo factor para conservar su proporción entre sí.
 */
export function PokeSprite({ slug, size = 40 }: { slug: string; size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <img
        src={spriteUrl(slug)}
        alt=""
        loading="lazy"
        className="pixelated max-h-none max-w-none"
        style={{ zoom: size / 40 }}
      />
    </span>
  );
}

export function Pokeball({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <circle cx="12" cy="12" r="10" fill="#f4f5f8" />
      <path d="M2 12a10 10 0 0 1 20 0z" fill="#ef4444" />
      <path d="M2 12h20" stroke="#1b1e2b" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="3.4" fill="#f4f5f8" stroke="#1b1e2b" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="10" fill="none" stroke="#1b1e2b" strokeWidth="1.6" />
    </svg>
  );
}

/** Sprites de un mazo; muestra una Poké Ball si no tiene Pokémon asignados. */
export function DeckSprites({ pokemon, size = 36 }: { pokemon: string[]; size?: number }) {
  if (!pokemon.length) {
    return (
      <span className="grid shrink-0 place-items-center" style={{ width: size, height: size }}>
        <Pokeball size={size * 0.6} />
      </span>
    );
  }
  return (
    <span className="flex shrink-0 items-center" style={{ height: size }}>
      {pokemon.map((slug) => (
        <PokeSprite key={slug} slug={slug} size={size} />
      ))}
    </span>
  );
}

export function DeckBadge({
  deck,
  size = 36,
  fallback = "Desconocido",
}: {
  deck: Archetype | null | undefined;
  size?: number;
  fallback?: string;
}) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <DeckSprites pokemon={deck?.pokemon ?? []} size={size} />
      <span className={`truncate ${deck?.pokemon.length ? "" : "text-muted"}`}>{deckName(deck?.pokemon, fallback)}</span>
    </span>
  );
}
