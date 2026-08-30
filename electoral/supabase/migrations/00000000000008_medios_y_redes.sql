-- =============================================================================
-- Medios digitales, redes sociales, métricas y menciones
-- =============================================================================
create table public.medios_digitales (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  tipo text not null check (tipo in ('periodico', 'portal', 'tv', 'radio', 'revista')),
  cobertura_geografica text not null default 'estatal' check (cobertura_geografica in ('nacional', 'estatal', 'municipal')),
  entidad_id uuid references public.entidades (id) on delete set null,
  sitio_web text,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_medios_updated_at before update on public.medios_digitales for each row execute function public.set_updated_at();

create table public.redes_sociales_cuentas (
  id uuid primary key default gen_random_uuid(),
  propietario_tipo text not null check (propietario_tipo in ('actor', 'medio')),
  propietario_id uuid not null,
  plataforma text not null check (plataforma in ('facebook', 'x', 'instagram', 'tiktok', 'youtube')),
  usuario_handle text,
  url text,
  verificado boolean not null default false,
  seguidores_actual int not null default 0 check (seguidores_actual >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (propietario_tipo, propietario_id, plataforma)
);
create index idx_redes_propietario on public.redes_sociales_cuentas (propietario_tipo, propietario_id);

create trigger trg_redes_updated_at before update on public.redes_sociales_cuentas for each row execute function public.set_updated_at();

-- Integridad referencial polimórfica (propietario_id -> actores_politicos o
-- medios_digitales según propietario_tipo), ya que Postgres no soporta FKs
-- condicionales de forma nativa.
create or replace function public.validar_propietario_red_social()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.propietario_tipo = 'actor' then
    if not exists (select 1 from public.actores_politicos where id = new.propietario_id) then
      raise exception 'propietario_id no corresponde a un actor político existente';
    end if;
  elsif new.propietario_tipo = 'medio' then
    if not exists (select 1 from public.medios_digitales where id = new.propietario_id) then
      raise exception 'propietario_id no corresponde a un medio digital existente';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_validar_propietario_red_social
  before insert or update on public.redes_sociales_cuentas
  for each row execute function public.validar_propietario_red_social();

create table public.metricas_digitales_historico (
  id uuid primary key default gen_random_uuid(),
  cuenta_id uuid not null references public.redes_sociales_cuentas (id) on delete cascade,
  fecha date not null,
  seguidores int not null default 0 check (seguidores >= 0),
  publicaciones int not null default 0 check (publicaciones >= 0),
  likes int not null default 0 check (likes >= 0),
  comentarios int not null default 0 check (comentarios >= 0),
  compartidos int not null default 0 check (compartidos >= 0),
  engagement_rate numeric(6, 4),
  created_at timestamptz not null default now(),
  unique (cuenta_id, fecha)
);
create index idx_metricas_cuenta_fecha on public.metricas_digitales_historico (cuenta_id, fecha desc);

create table public.publicaciones (
  id uuid primary key default gen_random_uuid(),
  cuenta_id uuid not null references public.redes_sociales_cuentas (id) on delete cascade,
  fecha timestamptz not null,
  contenido_resumen text,
  url text,
  likes int not null default 0 check (likes >= 0),
  comentarios int not null default 0 check (comentarios >= 0),
  compartidos int not null default 0 check (compartidos >= 0),
  alcance int,
  created_at timestamptz not null default now()
);
create index idx_publicaciones_cuenta_fecha on public.publicaciones (cuenta_id, fecha desc);

create table public.menciones_medios (
  id uuid primary key default gen_random_uuid(),
  medio_id uuid not null references public.medios_digitales (id) on delete cascade,
  actor_id uuid references public.actores_politicos (id) on delete set null,
  partido_id uuid references public.partidos (id) on delete set null,
  fecha timestamptz not null,
  titulo text not null,
  url text,
  sentimiento text check (sentimiento in ('positivo', 'neutral', 'negativo')),
  resumen text,
  created_at timestamptz not null default now(),
  check (actor_id is not null or partido_id is not null)
);
create index idx_menciones_medio on public.menciones_medios (medio_id);
create index idx_menciones_actor on public.menciones_medios (actor_id);
create index idx_menciones_partido on public.menciones_medios (partido_id);
create index idx_menciones_fecha on public.menciones_medios (fecha desc);

alter table public.medios_digitales enable row level security;
alter table public.redes_sociales_cuentas enable row level security;
alter table public.metricas_digitales_historico enable row level security;
alter table public.publicaciones enable row level security;
alter table public.menciones_medios enable row level security;
