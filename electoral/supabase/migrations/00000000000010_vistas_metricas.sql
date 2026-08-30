-- =============================================================================
-- Vistas de agregación para el dashboard y las métricas electorales
-- (security_invoker = true para que respeten las políticas RLS del usuario
-- que consulta, no las del dueño de la vista)
-- =============================================================================

create view public.vw_resultados_partido_eleccion
with (security_invoker = true) as
select
  rc.eleccion_id,
  rc.partido_id,
  p.siglas,
  p.nombre as partido_nombre,
  p.color_hex,
  sum(rc.votos) as votos
from public.resultados_casilla rc
join public.partidos p on p.id = rc.partido_id
where rc.partido_id is not null
group by rc.eleccion_id, rc.partido_id, p.siglas, p.nombre, p.color_hex;

create view public.vw_totales_eleccion
with (security_invoker = true) as
select
  eleccion_id,
  sum(lista_nominal) as lista_nominal,
  sum(votos_totales) as votos_totales,
  sum(votos_nulos) as votos_nulos,
  sum(votos_no_registrados) as votos_no_registrados,
  case when sum(lista_nominal) > 0
    then round(sum(votos_totales)::numeric / sum(lista_nominal), 4)
    else null end as participacion
from public.casilla_totales
group by eleccion_id;

create view public.vw_nep_eleccion
with (security_invoker = true) as
with totales as (
  select eleccion_id, sum(votos) as total_votos
  from public.vw_resultados_partido_eleccion
  group by eleccion_id
),
proporciones as (
  select v.eleccion_id, (v.votos::numeric / nullif(t.total_votos, 0)) as proporcion
  from public.vw_resultados_partido_eleccion v
  join totales t on t.eleccion_id = v.eleccion_id
)
select
  eleccion_id,
  case when sum(proporcion * proporcion) > 0
    then round(1 / sum(proporcion * proporcion), 2)
    else null end as nep
from proporciones
group by eleccion_id;

create view public.vw_margen_victoria_eleccion
with (security_invoker = true) as
with ranked as (
  select
    eleccion_id,
    votos,
    row_number() over (partition by eleccion_id order by votos desc) as posicion,
    sum(votos) over (partition by eleccion_id) as total_votos
  from public.vw_resultados_partido_eleccion
)
select
  eleccion_id,
  max(case when posicion = 1 then votos end) as votos_primero,
  max(case when posicion = 2 then votos end) as votos_segundo,
  max(total_votos) as total_votos,
  round(
    (max(case when posicion = 1 then votos end)::numeric - coalesce(max(case when posicion = 2 then votos end), 0))
    / nullif(max(total_votos), 0) * 100,
    2
  ) as margen_victoria_pct
from ranked
group by eleccion_id;

-- Casillas "esperadas" = las de la(s) entidad(es) que abarca la elección
-- (todas si es una elección federal sin entidad_id asignada).
create view public.vw_avance_captura_eleccion
with (security_invoker = true) as
select
  e.id as eleccion_id,
  count(distinct c.id) as casillas_esperadas,
  count(distinct ct.casilla_id) as casillas_capturadas,
  case when count(distinct c.id) > 0
    then round(count(distinct ct.casilla_id)::numeric / count(distinct c.id) * 100, 2)
    else null end as avance_pct
from public.elecciones e
left join public.secciones s on (e.entidad_id is null or s.entidad_id = e.entidad_id)
left join public.casillas c on c.seccion_id = s.id
left join public.casilla_totales ct on ct.eleccion_id = e.id and ct.casilla_id = c.id
group by e.id;

create view public.vw_menciones_por_actor
with (security_invoker = true) as
select
  actor_id,
  count(*) as total_menciones,
  count(*) filter (where sentimiento = 'positivo') as menciones_positivas,
  count(*) filter (where sentimiento = 'neutral') as menciones_neutrales,
  count(*) filter (where sentimiento = 'negativo') as menciones_negativas
from public.menciones_medios
where actor_id is not null
group by actor_id;

-- Volatilidad electoral (índice de Pedersen) entre dos elecciones, comparando
-- la proporción de voto de cada partido presente en cualquiera de las dos.
create or replace function public.volatilidad_pedersen(p_eleccion_a uuid, p_eleccion_b uuid)
returns numeric
language sql
stable
security invoker
as $$
  with a as (
    select partido_id, votos::numeric / nullif(sum(votos) over (), 0) as prop
    from public.vw_resultados_partido_eleccion where eleccion_id = p_eleccion_a
  ),
  b as (
    select partido_id, votos::numeric / nullif(sum(votos) over (), 0) as prop
    from public.vw_resultados_partido_eleccion where eleccion_id = p_eleccion_b
  ),
  combinado as (
    select coalesce(a.partido_id, b.partido_id) as partido_id,
           coalesce(a.prop, 0) as prop_a,
           coalesce(b.prop, 0) as prop_b
    from a full outer join b on a.partido_id = b.partido_id
  )
  select round(sum(abs(prop_a - prop_b)) / 2 * 100, 2) from combinado;
$$;
