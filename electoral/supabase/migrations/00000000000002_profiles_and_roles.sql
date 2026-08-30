-- =============================================================================
-- Usuarios, roles y RBAC
-- =============================================================================
create type public.user_role as enum ('administrador', 'analista', 'consulta');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  email text,
  role public.user_role not null default 'consulta',
  is_active boolean not null default true,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Funciones auxiliares de autorización (SECURITY DEFINER para poder
-- consultarse desde dentro de las políticas RLS de cualquier tabla,
-- incluida profiles, sin recursión).
create or replace function public.current_profile()
returns public.profiles
language sql
stable
security definer
set search_path = public
as $$
  select * from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role = 'administrador' and is_active from public.profiles where id = auth.uid()),
    false
  );
$$;

create or replace function public.can_write()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role in ('administrador', 'analista') and is_active from public.profiles where id = auth.uid()),
    false
  );
$$;

create or replace function public.is_active_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select is_active from public.profiles where id = auth.uid()),
    false
  );
$$;

-- Crea automáticamente el perfil cuando se registra un usuario en Supabase
-- Auth. El primer usuario que se registre en el proyecto queda como
-- Administrador (bootstrap); los siguientes entran como Consulta y deben ser
-- promovidos por un Administrador.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  existing_users int;
begin
  select count(*) into existing_users from public.profiles;

  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email),
    new.email,
    case when existing_users = 0 then 'administrador' else 'consulta' end::public.user_role
  );

  return new;
end;
$$;

create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Evita que un usuario no-administrador se autoasigne un rol distinto o se
-- reactive/desactive a sí mismo (protección contra escalamiento de
-- privilegios vía la API de Supabase).
create or replace function public.prevent_profile_privilege_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    if new.role is distinct from old.role or new.is_active is distinct from old.is_active then
      raise exception 'Solo un administrador puede modificar el rol o el estado de un usuario';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_prevent_privilege_escalation
  before update on public.profiles
  for each row execute function public.prevent_profile_privilege_escalation();

alter table public.profiles enable row level security;

create policy profiles_select on public.profiles
  for select using (id = auth.uid() or public.is_admin());

create policy profiles_update on public.profiles
  for update using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

create policy profiles_delete on public.profiles
  for delete using (public.is_admin());

-- No hay policy de INSERT: los perfiles solo se crean vía el trigger
-- (security definer) al registrarse en Supabase Auth.
