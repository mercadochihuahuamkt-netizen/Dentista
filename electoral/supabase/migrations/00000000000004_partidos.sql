-- =============================================================================
-- Partidos y coaliciones
-- =============================================================================
create table public.partidos (
  id uuid primary key default gen_random_uuid(),
  siglas text not null unique,
  nombre text not null,
  color_hex text,
  logo_url text,
  fecha_registro date,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_partidos_updated_at before update on public.partidos for each row execute function public.set_updated_at();

alter table public.partidos enable row level security;
