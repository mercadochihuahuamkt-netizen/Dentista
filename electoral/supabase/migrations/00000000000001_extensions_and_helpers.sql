-- =============================================================================
-- Extensiones y funciones auxiliares
-- =============================================================================
create extension if not exists pgcrypto;

-- PostGIS es opcional: solo se usa para el polígono de las secciones (mapa
-- coroplético). Si el proyecto Supabase no lo tiene habilitado, comenta esta
-- línea y la columna `geom` en 00000000000003_geografia.sql.
create extension if not exists postgis;

-- updated_at automático en cualquier tabla que tenga esa columna
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
