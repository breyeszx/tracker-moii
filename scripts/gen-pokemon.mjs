// Genera src/data/pokemon.json: lista de slugs de Pokémon que tienen sprite en Limitless
// (https://r2.limitlesstcg.net/pokemon/gen9/<slug>.png). Los nombres salen de PokeAPI y se
// adaptan a los de Limitless (ej. "ogerpon-wellspring-mask" → "ogerpon-wellspring").
// Uso: node scripts/gen-pokemon.mjs [archivo-de-mapa-id-a-slug.json]
import { writeFileSync } from "node:fs";

const SPRITES = "https://r2.limitlesstcg.net/pokemon/gen9";
const res = await fetch("https://pokeapi.co/api/v2/pokemon?limit=5000");
const { results } = await res.json();
const all = results
  .map((p) => ({ id: Number(p.url.split("/").filter(Boolean).pop()), name: p.name }))
  .filter(({ name }) => !/-(totem|cap|starter|gmax)\b|-totem-|-cap$/.test(name));

const exists = new Map();
async function hasSprite(slug) {
  if (!exists.has(slug)) {
    exists.set(slug, fetch(`${SPRITES}/${slug}.png`, { method: "HEAD" }).then((r) => r.ok));
  }
  return exists.get(slug);
}

/** Prueba el nombre completo y luego va quitando sufijos hasta encontrar un sprite. */
async function resolve(name) {
  const parts = name.split("-");
  for (let n = parts.length; n > 0; n--) {
    const slug = parts.slice(0, n).join("-");
    if (await hasSprite(slug)) return slug;
  }
  return null;
}

const byId = {};
const queue = [...all];
await Promise.all(
  Array.from({ length: 10 }, async () => {
    for (let item; (item = queue.shift()); ) {
      const slug = await resolve(item.name);
      if (slug) byId[item.id] = slug;
      else console.log("sin sprite:", item.name);
    }
  }),
);

// Mantiene el orden de la Pokédex y descarta formas que comparten sprite.
const slugs = [...new Set(all.map((p) => byId[p.id]).filter(Boolean))];
writeFileSync(new URL("../src/data/pokemon.json", import.meta.url), JSON.stringify(slugs));
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(byId));
console.log(`${slugs.length} sprites de ${all.length} pokémon`);
