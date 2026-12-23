-- ThaiGList — Autorização do mural “Novas na casa”
-- Rodar 1x no Supabase: Dashboard > SQL Editor > New query > colar tudo > Run.
-- Seguro rodar de novo. Não apaga dados.
--
-- Regra: o mural mostra só cadastros da última semana que autorizaram
-- explicitamente. Sem autorização, nome/foto ficam ocultos e não dá pra
-- enviar florzinha pra essa pessoa.

-- true = autorizou, false = não autorizou, null = ainda não respondeu.
alter table public.profiles
  add column if not exists welcome_wall_consent boolean;

-- Perfil novo nasce fora do mural; só entra quando autorizar.
alter table public.profiles
  alter column welcome_wall_opt_out set default true;

-- Autorização feita antes da ativação ficou registrada como opt_out=false:
-- preserva essa escolha em vez de sobrescrever.
update public.profiles
set welcome_wall_consent = true
where welcome_wall_consent is null
  and welcome_wall_opt_out = false
  and created_at >= now() - interval '7 days';

-- Mantém consentimento e opt-out combinando.
update public.profiles
set welcome_wall_opt_out = true
where welcome_wall_consent = false;

update public.profiles
set welcome_wall_opt_out = false
where welcome_wall_consent = true;

-- Cadastro da última semana sem resposta fica oculto até autorizar.
update public.profiles
set welcome_wall_opt_out = true
where created_at >= now() - interval '7 days'
  and welcome_wall_consent is null
  and welcome_wall_opt_out is distinct from false;

-- Florzinha só pra perfil público da última semana que autorizou.
drop policy if exists "welcome_flowers_insert_own" on public.welcome_flowers;
create policy "welcome_flowers_insert_own" on public.welcome_flowers
  for insert to authenticated with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.profiles p
      where p.id = recipient_id
        and p.public_profile = true
        and coalesce(p.welcome_wall_opt_out, true) = false
        and p.welcome_wall_consent = true
        and p.created_at >= now() - interval '7 days'
    )
  );
