-- ThaiGList — Autorização do mural “Novas na casa”
-- Rodar 1x no Supabase: Dashboard > SQL Editor > New query > colar tudo > Run.
-- Seguro rodar de novo. Não apaga dados.
--
-- Regra: quem se cadastrou a partir de 15/12/2026 20:45 (Brasília) só aparece
-- no mural depois de autorizar. Antes da autorização, a visualização fica
-- fechada e também não dá pra enviar florzinha pra essa pessoa.

-- true = autorizou, false = não autorizou, null = ainda não respondeu.
alter table public.profiles
  add column if not exists welcome_wall_consent boolean;

-- Perfil novo nasce fora do mural; só entra quando autorizar.
alter table public.profiles
  alter column welcome_wall_opt_out set default true;

-- Quem já tinha saído do mural continua fora, agora com a recusa registrada.
update public.profiles
set welcome_wall_consent = false
where welcome_wall_opt_out = true
  and welcome_wall_consent is null
  and created_at < timestamptz '2026-12-15 23:45:00+00';

-- Mantém consentimento e opt-out combinando.
update public.profiles
set welcome_wall_opt_out = true
where welcome_wall_consent = false;

update public.profiles
set welcome_wall_opt_out = false
where welcome_wall_consent = true;

-- Cadastro desta semana sem resposta fica oculto até autorizar.
update public.profiles
set welcome_wall_opt_out = true
where created_at >= timestamptz '2026-12-15 23:45:00+00'
  and welcome_wall_consent is null;

-- Florzinha só pra perfil público visível no mural: cadastro desta semana
-- precisa ter autorizado explicitamente.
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
