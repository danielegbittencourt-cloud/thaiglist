-- ThaiGList — Excluir a própria conta de verdade (dados + login)
-- Rodar 1x no Supabase: Dashboard > SQL Editor > New query > colar tudo > Run.
-- Seguro rodar de novo. Sem rodar, o botão "Excluir minha conta" apaga os
-- dados linha a linha pelo navegador (o que a RLS deixa), mas o login
-- (e-mail/Google) continua existindo. Com esta função, apaga tudo.

create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;

  -- Dados da usuária em cada tabela (tabela/coluna que não existir é ignorada).
  begin delete from public.user_drama_list      where user_id = uid;      exception when undefined_table or undefined_column then null; end;
  begin delete from public.drama_comments       where user_id = uid;      exception when undefined_table or undefined_column then null; end;
  begin delete from public.weekly_couple_votes  where user_id = uid;      exception when undefined_table or undefined_column then null; end;
  begin delete from public.weekly_topic_replies where user_id = uid;      exception when undefined_table or undefined_column then null; end;
  begin delete from public.user_badges          where user_id = uid;      exception when undefined_table or undefined_column then null; end;
  begin delete from public.share_events         where user_id = uid;      exception when undefined_table or undefined_column then null; end;
  begin delete from public.premiere_alerts_sent where user_id = uid;      exception when undefined_table or undefined_column then null; end;
  begin delete from public.contact_messages     where user_id = uid;      exception when undefined_table or undefined_column then null; end;
  begin delete from public.welcome_flowers      where sender_id = uid or recipient_id = uid;
        exception when undefined_table or undefined_column then null; end;
  begin delete from public.profiles             where id = uid;           exception when undefined_table or undefined_column then null; end;

  -- Por fim o login em si (cascata limpa qualquer resto ligado a ele).
  -- A foto no Storage (bucket avatars, pasta da usuária) é removida pelo
  -- site antes de chamar esta função.
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;
