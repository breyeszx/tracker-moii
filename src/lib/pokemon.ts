/** Sprites de Pokémon de Limitless TCG, identificados por nombre (ej. "dragapult", "absol-mega"). */
export function spriteUrl(slug: string) {
  return `https://r2.limitlesstcg.net/pokemon/gen9/${slug}.png`;
}

export function pokemonLabel(slug: string) {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
