-- Placar do jogo « Forró da Garoa — Desvia! »
-- Cole tudo no SQL Editor do Supabase e clique em Run.

create table if not exists public.scores (
  id         bigint generated always as identity primary key,
  nome       text        not null check (char_length(nome) between 1 and 12),
  pontos     integer     not null check (pontos between 1 and 100000),
  musico     text        not null check (musico in ('leo', 'clari', 'pandeiro', 'sanfona')),
  vilao      text        not null check (vilao in ('clari', 'sombra')),
  created_at timestamptz not null default now()
);

create index if not exists scores_pontos_idx on public.scores (pontos desc);

-- Segurança: o site pode LER o placar e INSERIR pontuações, nada mais
-- (sem políticas de update/delete = ninguém edita nem apaga pelo site).
alter table public.scores enable row level security;

drop policy if exists "placar: leitura publica" on public.scores;
create policy "placar: leitura publica"
  on public.scores for select
  to anon, authenticated
  using (true);

drop policy if exists "placar: envio publico" on public.scores;
create policy "placar: envio publico"
  on public.scores for insert
  to anon, authenticated
  with check (char_length(trim(nome)) between 1 and 12 and pontos between 1 and 100000);

grant usage on schema public to anon, authenticated;
grant select, insert on public.scores to anon, authenticated;
grant usage on sequence public.scores_id_seq to anon, authenticated;
