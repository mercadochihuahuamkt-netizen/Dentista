-- =============================================================================
-- Importaciones de Excel/CSV y auditoría
-- =============================================================================
create table public.importaciones (
  id uuid primary key default gen_random_uuid(),
  eleccion_id uuid references public.elecciones (id) on delete set null,
  tipo text not null check (tipo in ('resultados_casilla', 'lista_nominal', 'secciones', 'casillas')),
  nombre_archivo text not null,
  archivo_url text,
  estado text not null default 'pendiente' check (estado in (
    'pendiente', 'validando', 'lista_para_confirmar', 'procesando', 'completado', 'error'
  )),
  filas_totales int not null default 0,
  filas_validas int not null default 0,
  filas_error int not null default 0,
  errores jsonb not null default '[]'::jsonb,
  usuario_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  finalizado_at timestamptz
);
create index idx_importaciones_eleccion on public.importaciones (eleccion_id);
create index idx_importaciones_usuario on public.importaciones (usuario_id);

alter table public.importaciones enable row level security;

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid references public.profiles (id) on delete set null,
  accion text not null check (accion in ('insert', 'update', 'delete')),
  tabla_afectada text not null,
  registro_id uuid,
  detalles jsonb,
  created_at timestamptz not null default now()
);
create index idx_audit_logs_tabla on public.audit_logs (tabla_afectada);
create index idx_audit_logs_usuario on public.audit_logs (usuario_id);
create index idx_audit_logs_created on public.audit_logs (created_at desc);

alter table public.audit_logs enable row level security;

-- Storage bucket para los archivos originales de importación y para fotos
-- (candidatos, medios, avatares).
insert into storage.buckets (id, name, public)
values ('importaciones', 'importaciones', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;
