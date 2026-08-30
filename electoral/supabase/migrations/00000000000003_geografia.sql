-- =============================================================================
-- Geografía electoral: entidades → municipios → secciones → casillas
-- =============================================================================
create table public.entidades (
  id uuid primary key default gen_random_uuid(),
  clave text not null unique,
  nombre text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.municipios (
  id uuid primary key default gen_random_uuid(),
  entidad_id uuid not null references public.entidades (id) on delete restrict,
  clave text not null,
  nombre text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (entidad_id, clave)
);
create index idx_municipios_entidad on public.municipios (entidad_id);

create table public.distritos_federales (
  id uuid primary key default gen_random_uuid(),
  entidad_id uuid not null references public.entidades (id) on delete restrict,
  numero int not null,
  cabecera text,
  vigente_desde int not null,
  vigente_hasta int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (entidad_id, numero, vigente_desde)
);
create index idx_distritos_federales_entidad on public.distritos_federales (entidad_id);

create table public.distritos_locales (
  id uuid primary key default gen_random_uuid(),
  entidad_id uuid not null references public.entidades (id) on delete restrict,
  numero int not null,
  cabecera text,
  vigente_desde int not null,
  vigente_hasta int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (entidad_id, numero, vigente_desde)
);
create index idx_distritos_locales_entidad on public.distritos_locales (entidad_id);

create table public.secciones (
  id uuid primary key default gen_random_uuid(),
  entidad_id uuid not null references public.entidades (id) on delete restrict,
  municipio_id uuid not null references public.municipios (id) on delete restrict,
  distrito_federal_id uuid references public.distritos_federales (id) on delete set null,
  distrito_local_id uuid references public.distritos_locales (id) on delete set null,
  clave_seccion text not null,
  tipo text not null default 'urbana' check (tipo in ('urbana', 'rural', 'mixta')),
  lista_nominal_actual int,
  geom geometry(Polygon, 4326),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (entidad_id, clave_seccion)
);
create index idx_secciones_municipio on public.secciones (municipio_id);
create index idx_secciones_distrito_federal on public.secciones (distrito_federal_id);
create index idx_secciones_distrito_local on public.secciones (distrito_local_id);
create index idx_secciones_geom on public.secciones using gist (geom);

create table public.casillas (
  id uuid primary key default gen_random_uuid(),
  seccion_id uuid not null references public.secciones (id) on delete restrict,
  tipo text not null default 'basica' check (tipo in ('basica', 'contigua', 'extraordinaria', 'especial')),
  numero text not null,
  ubicacion text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (seccion_id, tipo, numero)
);
create index idx_casillas_seccion on public.casillas (seccion_id);

create trigger trg_entidades_updated_at before update on public.entidades for each row execute function public.set_updated_at();
create trigger trg_municipios_updated_at before update on public.municipios for each row execute function public.set_updated_at();
create trigger trg_distritos_federales_updated_at before update on public.distritos_federales for each row execute function public.set_updated_at();
create trigger trg_distritos_locales_updated_at before update on public.distritos_locales for each row execute function public.set_updated_at();
create trigger trg_secciones_updated_at before update on public.secciones for each row execute function public.set_updated_at();
create trigger trg_casillas_updated_at before update on public.casillas for each row execute function public.set_updated_at();

alter table public.entidades enable row level security;
alter table public.municipios enable row level security;
alter table public.distritos_federales enable row level security;
alter table public.distritos_locales enable row level security;
alter table public.secciones enable row level security;
alter table public.casillas enable row level security;
