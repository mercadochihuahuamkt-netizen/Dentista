-- =============================================================================
-- Actores políticos: perfil, trayectoria y candidaturas
-- =============================================================================
create table public.actores_politicos (
  id uuid primary key default gen_random_uuid(),
  nombre_completo text not null,
  fecha_nacimiento date,
  genero text,
  foto_url text,
  biografia text,
  activo boolean not null default true,
  creado_por uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_actores_nombre on public.actores_politicos using gin (to_tsvector('spanish', nombre_completo));

create trigger trg_actores_updated_at before update on public.actores_politicos for each row execute function public.set_updated_at();

create table public.trayectoria_politica (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.actores_politicos (id) on delete cascade,
  cargo text not null,
  institucion text,
  partido_id uuid references public.partidos (id) on delete set null,
  fecha_inicio date,
  fecha_fin date,
  descripcion text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (fecha_fin is null or fecha_inicio is null or fecha_fin >= fecha_inicio)
);
create index idx_trayectoria_actor on public.trayectoria_politica (actor_id);

create trigger trg_trayectoria_updated_at before update on public.trayectoria_politica for each row execute function public.set_updated_at();

create table public.candidaturas (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.actores_politicos (id) on delete cascade,
  eleccion_id uuid not null references public.elecciones (id) on delete cascade,
  partido_id uuid references public.partidos (id) on delete set null,
  coalicion_id uuid references public.coaliciones (id) on delete set null,
  cargo_disputado text not null,
  ambito text not null check (ambito in ('federal', 'estatal', 'municipal')),
  entidad_id uuid references public.entidades (id) on delete set null,
  municipio_id uuid references public.municipios (id) on delete set null,
  distrito_federal_id uuid references public.distritos_federales (id) on delete set null,
  distrito_local_id uuid references public.distritos_locales (id) on delete set null,
  propietario_suplente text not null default 'propietario' check (propietario_suplente in ('propietario', 'suplente')),
  votos_obtenidos int,
  posicion_final int,
  gano boolean,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (actor_id, eleccion_id, cargo_disputado)
);
create index idx_candidaturas_actor on public.candidaturas (actor_id);
create index idx_candidaturas_eleccion on public.candidaturas (eleccion_id);
create index idx_candidaturas_partido on public.candidaturas (partido_id);

create trigger trg_candidaturas_updated_at before update on public.candidaturas for each row execute function public.set_updated_at();

alter table public.actores_politicos enable row level security;
alter table public.trayectoria_politica enable row level security;
alter table public.candidaturas enable row level security;
