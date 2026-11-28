-- Sazón AI Expert Chat — esquema inicial
create schema if not exists private;

-- PROFILES -------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'USER' check (role in ('ADMIN','USER')),
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- CONVERSATIONS ---------------------------------------------------------
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default 'Nueva conversación',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index conversations_user_updated_idx on public.conversations (user_id, updated_at desc);

-- MESSAGES --------------------------------------------------------------
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  tokens int,
  created_at timestamptz not null default now()
);
create index messages_conversation_created_idx on public.messages (conversation_id, created_at);
create index messages_created_idx on public.messages (created_at);

-- MEAL PLANS ------------------------------------------------------------
create table public.meal_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  week_start date not null,
  plan jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, week_start)
);

-- ASSISTANT CONFIG (fila única) -----------------------------------------
create table public.assistant_config (
  id int primary key default 1 check (id = 1),
  system_prompt text not null,
  model text not null default 'openai/gpt-oss-120b',
  temperature numeric(3,2) not null default 0.7 check (temperature >= 0 and temperature <= 1.5),
  max_tokens int not null default 1500 check (max_tokens between 100 and 8000),
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- HELPERS (schema privado, no expuesto) ---------------------------------
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'ADMIN'
  );
$$;
revoke all on function private.is_admin() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)));
  return new;
end;
$$;
revoke all on function private.handle_new_user() from public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- RLS --------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.meal_plans enable row level security;
alter table public.assistant_config enable row level security;

-- profiles: cada quien ve/edita el suyo; el rol no es editable por el usuario
create policy "profiles_select_own" on public.profiles for select to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()));
create policy "profiles_update_own" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
revoke update on public.profiles from authenticated, anon;
grant update (full_name, preferences) on public.profiles to authenticated;

-- conversations
create policy "conversations_select_own" on public.conversations for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "conversations_insert_own" on public.conversations for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "conversations_update_own" on public.conversations for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "conversations_delete_own" on public.conversations for delete to authenticated
  using ((select auth.uid()) = user_id);

-- messages (vía la conversación)
create policy "messages_select_own" on public.messages for select to authenticated
  using (exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = (select auth.uid())));
create policy "messages_insert_own" on public.messages for insert to authenticated
  with check (exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = (select auth.uid())));

-- meal plans
create policy "meal_plans_select_own" on public.meal_plans for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "meal_plans_insert_own" on public.meal_plans for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "meal_plans_update_own" on public.meal_plans for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "meal_plans_delete_own" on public.meal_plans for delete to authenticated
  using ((select auth.uid()) = user_id);

-- assistant config: lectura autenticados, escritura solo ADMIN
create policy "config_select_auth" on public.assistant_config for select to authenticated using (true);
create policy "config_update_admin" on public.assistant_config for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- GRANTS para el Data API
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.conversations to authenticated;
grant select, insert on public.messages to authenticated;
grant select, insert, update, delete on public.meal_plans to authenticated;
grant select, update on public.assistant_config to authenticated;
revoke all on all tables in schema public from anon;
