# Tracker Moii

App web para registrar torneos de Pokémon TCG: mazo jugado, rondas (Bo1/Bo3), moneda, quién partió y mazo rival; con dashboard de matchups y ranking entre jugadores.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Supabase (Postgres + Auth con Google) · Vercel.
Los sprites de Pokémon son los de [Limitless TCG](https://limitlesstcg.com) (`r2.limitlesstcg.net/pokemon/gen9/<nombre>.png`).

## Puesta en marcha

### 1. Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. En **SQL Editor**, pega y ejecuta en orden `supabase/migrations/0001_init.sql` (tablas, RLS, funciones de ranking y mazos iniciales) `0002_torneos_moii.sql` (torneos de Moii) y `0003_mazos_por_pokemon.sql` (mazos identificados por sus Pokémon).
3. En **Project Settings → API** copia la URL del proyecto y la clave *publishable* (o *anon*).

### 2. Login con Google

1. En [Google Cloud Console](https://console.cloud.google.com/apis/credentials) crea un **ID de cliente OAuth** de tipo *Aplicación web*.
   - URI de redireccionamiento autorizado: `https://TU-PROYECTO.supabase.co/auth/v1/callback`
2. En Supabase → **Authentication → Providers → Google**, actívalo y pega el Client ID y el Client Secret.
3. En Supabase → **Authentication → URL Configuration**:
   - *Site URL*: tu dominio de producción (ej. `https://tracker-moii.vercel.app`)
   - *Redirect URLs*: `http://localhost:3000/auth/callback` y `https://TU-DOMINIO/auth/callback`

### 3. Local

```bash
cp .env.example .env.local   # completa URL y clave de Supabase
npm install
npm run dev
```

### 4. Vercel

Importa el repositorio en Vercel y define las mismas variables de entorno
(`NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`). No requiere más configuración.

## Cómo está organizado

| Ruta | Qué hace |
| --- | --- |
| `/` | Landing y login con Google |
| `/dashboard` | Winrate, matchups, efecto de la moneda y del turno, rendimiento por mazo |
| `/torneos`, `/torneos/nuevo`, `/torneos/[id]` | Historial, alta, detalle y edición de torneos |
| `/ranking` | Tabla comparativa de jugadores y meta de la comunidad |
| `/perfil` | Nombre visible, aparecer o no en el ranking, cerrar sesión |

- `src/proxy.ts` refresca la sesión y protege las rutas privadas.
- `src/app/(app)/actions.ts` contiene las Server Actions (guardar/eliminar torneo, crear mazo, perfil).
- `src/lib/stats.ts` calcula las estadísticas del dashboard.
- `scripts/gen-pokemon.mjs` regenera `src/data/pokemon.json` (nombres de Pokémon con sprite en Limitless).

## Modelo de datos y privacidad

- `tournaments` y `matches` son privados por RLS: cada usuario solo lee y escribe lo suyo.
- El ranking y el meta se exponen únicamente como agregados mediante las funciones
  `get_ranking` y `get_meta` (`security definer`), sin revelar torneos ni rivales.
- Solo los torneos marcados como **torneo de Moii** (`tournaments.is_moii`) entran en el ranking y el meta;
  el resto queda únicamente en el dashboard de quien lo registró.
- `archetypes` es el catálogo compartido de mazos: cada mazo se identifica por 1 o 2 Pokémon y se crea
  solo la primera vez que alguien elige esa combinación.
- Las estadísticas cuentan solo partidas jugadas: los byes y empates intencionales (ID) quedan
  en el récord del torneo pero no afectan winrates.
