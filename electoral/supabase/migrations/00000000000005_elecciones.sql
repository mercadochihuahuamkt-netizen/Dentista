-- =============================================================================
-- Elecciones (procesos electorales)
-- =============================================================================
create table public.elecciones (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  tipo text not null check (tipo in (
    'presidencial', 'gubernatura', 'diputacion_federal', 'diputacion_local',
    'alcaldia', 'senaduria', 'otro'
  )),
  ambito text not null check (ambito in ('federal', 'estatal', 'municipal')),
  entidad_id uuid references public.entidades (id) on delete set null,
  anio int not null,
  fecha date not null,
  estado text not null default 'planeada' check (estado in ('planeada', 'en_curso', 'cerrada')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_elecciones_anio on public.elecciones (anio);
create index idx_elecciones_entidad on public.elecciones (entidad_id);

create trigger trg_elecciones_updated_at before update on public.elecciones for each row execute function public.set_updated_at();

alter table public.elecciones enable row level security;

-- Coaliciones (dependen de una elección)
create table public.coaliciones (
  id uuid primary key default gen_random_uuid(),
  eleccion_id uuid not null references public.elecciones (id) on delete cascade,
  nombre text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_coaliciones_eleccion on public.coaliciones (eleccion_id);

create trigger trg_coaliciones_updated_at before update on public.coaliciones for each row execute function public.set_updated_at();

create table public.coalicion_partidos (
  coalicion_id uuid not null references public.coaliciones (id) on delete cascade,
  partido_id uuid not null references public.partidos (id) on delete cascade,
  primary key (coalicion_id, partido_id)
);

alter table public.coaliciones enable row level security;
alter table public.coalicion_partidos enable row level security;
