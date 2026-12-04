-- Tracker de torneos Pokémon TCG — esquema inicial
-- Ejecutar en Supabase: SQL Editor → pegar y correr (o `supabase db push`).

-- ───────────────────────── Perfiles ─────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  avatar_url text,
  show_in_ranking boolean not null default true,
  created_at timestamptz not null default now()
);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    left(
      coalesce(
        nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
        nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
        nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
        'Entrenador'
      ),
      40
    ),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────── Mazos (arquetipos) ─────────────────────────
-- Catálogo compartido: así los matchups y el ranking son comparables entre jugadores.
-- `pokemon` guarda hasta 2 nombres de sprite de Limitless (ej. 'dragapult', 'absol-mega').
create table public.archetypes (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 2 and 40),
  pokemon text[] not null default '{}' check (cardinality(pokemon) <= 2),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index archetypes_name_key on public.archetypes (lower(name));

-- ───────────────────────── Torneos ─────────────────────────
create table public.tournaments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  played_on date not null,
  category text not null default 'local'
    check (category in ('local', 'challenge', 'cup', 'regional', 'international', 'worlds', 'online', 'other')),
  format text not null default 'standard'
    check (format in ('standard', 'expanded', 'glc', 'other')),
  location text check (char_length(location) <= 80),
  archetype_id bigint not null references public.archetypes (id),
  players int check (players > 0),
  placement int check (placement > 0),
  notes text check (char_length(notes) <= 2000),
  created_at timestamptz not null default now()
);
create index tournaments_user_idx on public.tournaments (user_id, played_on desc);

-- ───────────────────────── Partidas (rondas) ─────────────────────────
-- kind: played = jugada, bye = bye (cuenta como victoria), id = empate intencional.
-- games: [{ "result": "W" | "L" | "T", "first": true | false | null }, ...]
create table public.matches (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  round int not null check (round > 0),
  phase text not null default 'swiss' check (phase in ('swiss', 'top')),
  kind text not null default 'played' check (kind in ('played', 'bye', 'id')),
  best_of smallint not null default 3 check (best_of in (1, 3)),
  opponent_name text check (char_length(opponent_name) <= 60),
  opponent_archetype_id bigint references public.archetypes (id),
  won_coin boolean,
  result text not null check (result in ('W', 'L', 'T')),
  games jsonb not null default '[]'::jsonb check (jsonb_typeof(games) = 'array'),
  notes text check (char_length(notes) <= 500),
  created_at timestamptz not null default now(),
  unique (tournament_id, round)
);
create index matches_user_idx on public.matches (user_id);
create index matches_opponent_idx on public.matches (opponent_archetype_id);

-- ───────────────────────── Seguridad (RLS) ─────────────────────────
alter table public.profiles enable row level security;
alter table public.archetypes enable row level security;
alter table public.tournaments enable row level security;
alter table public.matches enable row level security;

create policy "perfil propio: leer" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "perfil propio: editar" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "mazos: leer" on public.archetypes
  for select to authenticated using (true);
create policy "mazos: crear" on public.archetypes
  for insert to authenticated with check (created_by = (select auth.uid()));

create policy "torneos propios" on public.tournaments
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "partidas propias" on public.matches
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.tournaments t
      where t.id = tournament_id and t.user_id = (select auth.uid())
    )
  );

-- ───────────────────────── Ranking y meta ─────────────────────────
-- Los torneos y partidas son privados; el resto de jugadores solo ve estos agregados.
-- Las estadísticas cuentan solo partidas jugadas (sin byes ni empates intencionales).
create function public.get_ranking(p_format text default null, p_since date default null)
returns table (
  user_id uuid,
  display_name text,
  avatar_url text,
  tournaments bigint,
  matches bigint,
  wins bigint,
  losses bigint,
  ties bigint,
  coin_wins bigint,
  coin_total bigint,
  top_archetype_id bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  with t as (
    select tr.id, tr.user_id, tr.archetype_id
    from public.tournaments tr
    join public.profiles p on p.id = tr.user_id
    where (select auth.uid()) is not null
      and (p.show_in_ranking or p.id = (select auth.uid()))
      and (p_format is null or tr.format = p_format)
      and (p_since is null or tr.played_on >= p_since)
  ),
  tc as (
    select t.user_id, count(*) as tournaments from t group by t.user_id
  ),
  m as (
    select
      t.user_id,
      count(*) filter (where mt.kind = 'played') as matches,
      count(*) filter (where mt.kind = 'played' and mt.result = 'W') as wins,
      count(*) filter (where mt.kind = 'played' and mt.result = 'L') as losses,
      count(*) filter (where mt.kind = 'played' and mt.result = 'T') as ties,
      count(*) filter (where mt.kind = 'played' and mt.won_coin) as coin_wins,
      count(*) filter (where mt.kind = 'played' and mt.won_coin is not null) as coin_total
    from t
    join public.matches mt on mt.tournament_id = t.id
    group by t.user_id
  ),
  fav as (
    select distinct on (x.user_id) x.user_id, x.archetype_id
    from (
      select t.user_id, t.archetype_id, count(*) as c
      from t group by t.user_id, t.archetype_id
    ) x
    order by x.user_id, x.c desc, x.archetype_id
  )
  select
    p.id,
    p.display_name,
    p.avatar_url,
    tc.tournaments,
    coalesce(m.matches, 0),
    coalesce(m.wins, 0),
    coalesce(m.losses, 0),
    coalesce(m.ties, 0),
    coalesce(m.coin_wins, 0),
    coalesce(m.coin_total, 0),
    fav.archetype_id
  from tc
  join public.profiles p on p.id = tc.user_id
  left join m on m.user_id = tc.user_id
  left join fav on fav.user_id = tc.user_id;
$$;

create function public.get_meta(p_format text default null, p_since date default null)
returns table (
  archetype_id bigint,
  players bigint,
  tournaments bigint,
  matches bigint,
  wins bigint,
  losses bigint,
  ties bigint,
  faced bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  with t as (
    select tr.id, tr.user_id, tr.archetype_id
    from public.tournaments tr
    where (select auth.uid()) is not null
      and (p_format is null or tr.format = p_format)
      and (p_since is null or tr.played_on >= p_since)
  ),
  used as (
    select t.archetype_id, count(distinct t.user_id) as players, count(*) as tournaments
    from t group by t.archetype_id
  ),
  res as (
    select
      t.archetype_id,
      count(*) as matches,
      count(*) filter (where mt.result = 'W') as wins,
      count(*) filter (where mt.result = 'L') as losses,
      count(*) filter (where mt.result = 'T') as ties
    from t
    join public.matches mt on mt.tournament_id = t.id
    where mt.kind = 'played'
    group by t.archetype_id
  ),
  opp as (
    select mt.opponent_archetype_id as archetype_id, count(*) as faced
    from t
    join public.matches mt on mt.tournament_id = t.id
    where mt.kind = 'played' and mt.opponent_archetype_id is not null
    group by mt.opponent_archetype_id
  )
  select
    a.id,
    coalesce(used.players, 0),
    coalesce(used.tournaments, 0),
    coalesce(res.matches, 0),
    coalesce(res.wins, 0),
    coalesce(res.losses, 0),
    coalesce(res.ties, 0),
    coalesce(opp.faced, 0)
  from public.archetypes a
  left join used on used.archetype_id = a.id
  left join res on res.archetype_id = a.id
  left join opp on opp.archetype_id = a.id
  where coalesce(used.tournaments, 0) + coalesce(opp.faced, 0) > 0;
$$;

revoke execute on function public.get_ranking(text, date) from public, anon;
revoke execute on function public.get_meta(text, date) from public, anon;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.get_ranking(text, date) to authenticated;
grant execute on function public.get_meta(text, date) to authenticated;

-- ───────────────────────── Mazos iniciales ─────────────────────────
-- Cualquier usuario puede agregar más desde la app.
insert into public.archetypes (name, pokemon, created_by) values
  ('Dragapult ex', '{dragapult,dusknoir}', null),
  ('Gardevoir ex', '{gardevoir}', null),
  ('Mega Gardevoir ex', '{gardevoir-mega}', null),
  ('Charizard ex', '{charizard,pidgeot}', null),
  ('Raging Bolt ex', '{raging-bolt,ogerpon}', null),
  ('Gholdengo ex', '{gholdengo}', null),
  ('Grimmsnarl ex', '{grimmsnarl,froslass}', null),
  ('Joltik Box', '{joltik,pikachu}', null),
  ('Flareon ex', '{flareon,noctowl}', null),
  ('Tera Box', '{terapagos,noctowl}', null),
  ('Mega Absol Box', '{absol-mega,kangaskhan-mega}', null),
  ('Mega Venusaur ex', '{venusaur-mega}', null),
  ('Mega Lucario ex', '{lucario-mega,hariyama}', null),
  ('Mega Dragonite ex', '{dragonite-mega}', null),
  ('Ceruledge ex', '{ceruledge}', null),
  ('Crustle', '{crustle}', null),
  ('Alakazam', '{alakazam,dudunsparce}', null),
  ('Typhlosion de Ethan', '{typhlosion}', null),
  ('Zoroark de N', '{zoroark,reshiram}', null),
  ('Zacian de Hop', '{zacian}', null),
  ('Garchomp de Cynthia', '{garchomp}', null),
  ('Mewtwo del Team Rocket', '{mewtwo}', null),
  ('Archaludon ex', '{archaludon}', null),
  ('Roaring Moon ex', '{roaring-moon}', null),
  ('Miraidon ex', '{miraidon}', null),
  ('Lugia', '{lugia}', null),
  ('Slowking', '{slowking}', null),
  ('Blissey ex', '{blissey}', null),
  ('Milotic ex', '{milotic}', null),
  ('Feraligatr', '{feraligatr}', null),
  ('Hydreigon ex', '{hydreigon}', null),
  ('Toxtricity Box', '{toxtricity}', null),
  ('Pecharunt ex', '{pecharunt,okidogi}', null),
  ('Otro', '{}', null);
