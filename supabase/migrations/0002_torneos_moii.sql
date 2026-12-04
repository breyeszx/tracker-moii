-- Torneos de Moii: solo los torneos marcados como "de Moii" entran en el ranking y el meta globales.
-- El resto queda únicamente en el dashboard personal de quien lo registró.
-- Ejecutar después de 0001_init.sql.

alter table public.tournaments
  add column if not exists is_moii boolean not null default false;
create index if not exists tournaments_moii_idx on public.tournaments (played_on) where is_moii;

create or replace function public.get_ranking(p_format text default null, p_since date default null)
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
      and tr.is_moii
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

create or replace function public.get_meta(p_format text default null, p_since date default null)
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
      and tr.is_moii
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
