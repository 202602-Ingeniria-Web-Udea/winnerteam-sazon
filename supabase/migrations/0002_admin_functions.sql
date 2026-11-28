-- Funciones de administración. SECURITY DEFINER a propósito: cada una valida
-- private.is_admin() antes de hacer nada (el linter de Supabase lo advierte como WARN esperado).

-- Estadísticas generales (solo ADMIN)
create or replace function public.admin_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare result jsonb;
begin
  if not private.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  select jsonb_build_object(
    'users', (select count(*) from public.profiles),
    'admins', (select count(*) from public.profiles where role = 'ADMIN'),
    'conversations', (select count(*) from public.conversations),
    'messages', (select count(*) from public.messages),
    'plans', (select count(*) from public.meal_plans),
    'messages_per_day', (
      select coalesce(jsonb_agg(jsonb_build_object('day', d::date, 'count', coalesce(m.cnt, 0)) order by d), '[]'::jsonb)
      from generate_series((now() at time zone 'utc')::date - 6, (now() at time zone 'utc')::date, interval '1 day') d
      left join (
        select (created_at at time zone 'utc')::date as day, count(*) cnt
        from public.messages
        where created_at >= now() - interval '7 days'
        group by 1
      ) m on m.day = d::date
    ),
    'top_users', (
      select coalesce(jsonb_agg(t), '[]'::jsonb) from (
        select p.email, p.full_name, count(m.id) as messages
        from public.profiles p
        join public.conversations c on c.user_id = p.id
        join public.messages m on m.conversation_id = c.id and m.role = 'user'
        group by p.id order by messages desc limit 5
      ) t
    )
  ) into result;
  return result;
end;
$$;

-- Cambio de rol (solo ADMIN, no puede degradarse a sí mismo)
create or replace function public.admin_set_role(target uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if new_role not in ('ADMIN','USER') then
    raise exception 'invalid_role' using errcode = '22023';
  end if;
  if target = (select auth.uid()) and new_role <> 'ADMIN' then
    raise exception 'cannot_demote_self' using errcode = '22023';
  end if;
  update public.profiles set role = new_role where id = target;
  if not found then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.admin_stats() from public, anon;
revoke all on function public.admin_set_role(uuid, text) from public, anon;
grant execute on function public.admin_stats() to authenticated;
grant execute on function public.admin_set_role(uuid, text) to authenticated;

-- Listado de usuarios con conteos (solo ADMIN)
create or replace function public.admin_users()
returns table (id uuid, email text, full_name text, role text, created_at timestamptz, conversations bigint, plans bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query
    select p.id, p.email, p.full_name, p.role, p.created_at,
      (select count(*) from public.conversations c where c.user_id = p.id),
      (select count(*) from public.meal_plans mp where mp.user_id = p.id)
    from public.profiles p order by p.created_at;
end;
$$;
revoke all on function public.admin_users() from public, anon;
grant execute on function public.admin_users() to authenticated;
