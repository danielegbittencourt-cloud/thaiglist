-- ThaiGList — Florzinhas de boas-vindas + Tópico da semana (piloto)
-- Rodar 1x no Supabase: Dashboard > SQL Editor > colar tudo > Run.
-- Seguro rodar de novo. Até rodar, a Comunidade usa fallback neste aparelho
-- (a flor/resposta fica guardada só no aparelho de quem enviou, com aviso na tela).

-- 1) Autorização/opt-out do mural de boas-vindas + flag de moderação
-- Quem se cadastrou a partir de 15/12/2026 20:45 (Brasília) só aparece no
-- mural depois de autorizar: consent true=autorizou, false=não, null=sem resposta.
alter table public.profiles
  add column if not exists welcome_wall_opt_out boolean not null default true;
alter table public.profiles
  alter column welcome_wall_opt_out set default true;
alter table public.profiles
  add column if not exists welcome_wall_consent boolean;
update public.profiles
set welcome_wall_consent = false
where welcome_wall_opt_out = true and welcome_wall_consent is null
  and created_at < timestamptz '2026-12-15 23:45:00+00';
update public.profiles set welcome_wall_opt_out = true
where welcome_wall_consent = false;
update public.profiles set welcome_wall_opt_out = false
where welcome_wall_consent = true;
update public.profiles set welcome_wall_opt_out = true
where created_at >= timestamptz '2026-12-15 23:45:00+00'
  and welcome_wall_consent is null;
alter table public.profiles
  add column if not exists is_admin boolean not null default false;

-- Moderação do tópico: a Nelly pode apagar qualquer resposta.
-- (Se houver outra usuária chamada Nelly um dia, conferir antes de rodar de novo.)
update public.profiles set is_admin = true where display_name = 'Nelly';

-- 2) Florzinhas: uma por remetente para cada pessoa nova, sem ranking.
create table if not exists public.welcome_flowers (
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (sender_id, recipient_id),
  check (sender_id <> recipient_id)
);

alter table public.welcome_flowers enable row level security;

drop policy if exists "welcome_flowers_select_public" on public.welcome_flowers;
create policy "welcome_flowers_select_public" on public.welcome_flowers
  for select using (true);

-- Só envia a própria flor, e só pra perfil público visível no mural.
-- Cadastro desta semana precisa ter autorizado explicitamente.
drop policy if exists "welcome_flowers_insert_own" on public.welcome_flowers;
create policy "welcome_flowers_insert_own" on public.welcome_flowers
  for insert to authenticated with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.profiles p
      where p.id = recipient_id
        and p.public_profile = true
        and coalesce(p.welcome_wall_opt_out, true) = false
        and (
          p.created_at < timestamptz '2026-12-15 23:45:00+00'
          or p.welcome_wall_consent = true
        )
    )
  );
-- Sem update/delete: flor enviada fica (gesto de boas-vindas, não moeda).

-- 3) Tópico da semana: respostas da piloto "Qual GL te trouxe até aqui?"
create table if not exists public.weekly_topic_replies (
  id bigint generated always as identity primary key,
  topic_key text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 280),
  created_at timestamptz not null default now()
);

alter table public.weekly_topic_replies enable row level security;

drop policy if exists "weekly_topic_replies_select_public" on public.weekly_topic_replies;
create policy "weekly_topic_replies_select_public" on public.weekly_topic_replies
  for select using (true);

drop policy if exists "weekly_topic_replies_insert_own" on public.weekly_topic_replies;
create policy "weekly_topic_replies_insert_own" on public.weekly_topic_replies
  for insert to authenticated with check (auth.uid() = user_id);

-- Moderação simples: apaga a própria resposta; admin apaga qualquer uma.
drop policy if exists "weekly_topic_replies_delete_own_or_admin" on public.weekly_topic_replies;
create policy "weekly_topic_replies_delete_own_or_admin" on public.weekly_topic_replies
  for delete to authenticated using (
    auth.uid() = user_id
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
  );

grant select on public.welcome_flowers to anon, authenticated;
grant insert on public.welcome_flowers to authenticated;
grant select on public.weekly_topic_replies to anon, authenticated;
grant insert, delete on public.weekly_topic_replies to authenticated;
grant usage, select on sequence public.weekly_topic_replies_id_seq to authenticated;
