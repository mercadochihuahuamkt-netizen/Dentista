-- =============================================================================
-- Resultados electorales por casilla
-- =============================================================================
create table public.resultados_casilla (
  id uuid primary key default gen_random_uuid(),
  eleccion_id uuid not null references public.elecciones (id) on delete cascade,
  casilla_id uuid not null references public.casillas (id) on delete cascade,
  partido_id uuid references public.partidos (id) on delete set null,
  coalicion_id uuid references public.coaliciones (id) on delete set null,
  candidatura_id uuid references public.candidaturas (id) on delete set null,
  votos int not null check (votos >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index uq_resultados_casilla
  on public.resultados_casilla (eleccion_id, casilla_id, coalesce(partido_id, '00000000-0000-0000-0000-000000000000'), coalesce(candidatura_id, '00000000-0000-0000-0000-000000000000'));
create index idx_resultados_eleccion on public.resultados_casilla (eleccion_id);
create index idx_resultados_casilla_casilla on public.resultados_casilla (casilla_id);
create index idx_resultados_partido on public.resultados_casilla (partido_id);
create index idx_resultados_candidatura on public.resultados_casilla (candidatura_id);

create trigger trg_resultados_casilla_updated_at before update on public.resultados_casilla for each row execute function public.set_updated_at();

create table public.casilla_totales (
  id uuid primary key default gen_random_uuid(),
  eleccion_id uuid not null references public.elecciones (id) on delete cascade,
  casilla_id uuid not null references public.casillas (id) on delete cascade,
  lista_nominal int not null default 0 check (lista_nominal >= 0),
  votos_totales int not null default 0 check (votos_totales >= 0),
  votos_nulos int not null default 0 check (votos_nulos >= 0),
  votos_no_registrados int not null default 0 check (votos_no_registrados >= 0),
  actualizado_en timestamptz not null default now(),
  unique (eleccion_id, casilla_id)
);
create index idx_casilla_totales_eleccion on public.casilla_totales (eleccion_id);

alter table public.resultados_casilla enable row level security;
alter table public.casilla_totales enable row level security;

-- ---------------------------------------------------------------------------
-- Recalcula votos_obtenidos / posicion_final / gano en candidaturas cuando
-- cambian los resultados de casilla de la elección correspondiente.
-- ---------------------------------------------------------------------------
create or replace function public.recalcular_candidaturas_eleccion(p_eleccion_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  with votos_por_candidatura as (
    select candidatura_id, sum(votos) as votos
    from public.resultados_casilla
    where eleccion_id = p_eleccion_id and candidatura_id is not null
    group by candidatura_id
  ),
  candidaturas_con_grupo as (
    -- "grupo" identifica la contienda (mismo cargo + misma geografía) para
    -- poder rankear a los candidatos entre sí dentro de esa contienda.
    select
      c.id as candidatura_id,
      coalesce(v.votos, 0) as votos,
      c.cargo_disputado || '|' || coalesce(c.entidad_id::text, '') || '|' ||
        coalesce(c.municipio_id::text, '') || '|' ||
        coalesce(c.distrito_federal_id::text, '') || '|' ||
        coalesce(c.distrito_local_id::text, '') as grupo
    from public.candidaturas c
    left join votos_por_candidatura v on v.candidatura_id = c.id
    where c.eleccion_id = p_eleccion_id
  ),
  clasificado as (
    select
      candidatura_id,
      votos,
      row_number() over (partition by grupo order by votos desc) as posicion
    from candidaturas_con_grupo
  )
  update public.candidaturas c
  set votos_obtenidos = clasificado.votos,
      posicion_final = clasificado.posicion,
      gano = (clasificado.posicion = 1)
  from clasificado
  where c.id = clasificado.candidatura_id;
end;
$$;

create or replace function public.trg_resultados_casilla_recalcular()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.recalcular_candidaturas_eleccion(coalesce(new.eleccion_id, old.eleccion_id));
  return coalesce(new, old);
end;
$$;

create trigger trg_resultados_casilla_after_change
  after insert or update or delete on public.resultados_casilla
  for each row execute function public.trg_resultados_casilla_recalcular();
