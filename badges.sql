-- Badges ThaiGList — rodar 1x no Supabase SQL Editor
-- (Dashboard > SQL Editor > colar tudo > Run). Seguro rodar de novo.
-- Até rodar, o site funciona no fallback: badges calculados dos dados
-- existentes + compartilhamentos registrados no aparelho (anti-spam igual).

create table if not exists public.user_badges (
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_id text not null,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

create table if not exists public.share_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  drama_id bigint references public.dramas(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.user_badges enable row level security;
alter table public.share_events enable row level security;

-- Leitura pública dos badges (aparecem na Comunidade/perfil público)
drop policy if exists "user_badges_select_public" on public.user_badges;
create policy "user_badges_select_public" on public.user_badges
  for select using (true);

-- Cada usuária grava só os próprios desbloqueios
drop policy if exists "user_badges_insert_own" on public.user_badges;
create policy "user_badges_insert_own" on public.user_badges
  for insert to authenticated with check (auth.uid() = user_id);

-- Compartilhamentos: lê e grava só os próprios
drop policy if exists "share_events_select_own" on public.share_events;
create policy "share_events_select_own" on public.share_events
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "share_events_insert_own" on public.share_events;
create policy "share_events_insert_own" on public.share_events
  for insert to authenticated with check (auth.uid() = user_id);
