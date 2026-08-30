-- =============================================================================
-- Políticas RLS (por rol) para el resto de las tablas de negocio
-- Administrador: CRUD completo. Analista: SELECT/INSERT/UPDATE (sin DELETE).
-- Consulta: solo SELECT.
-- =============================================================================
do $$
declare
  t text;
  tablas text[] := array[
    'entidades', 'municipios', 'distritos_federales', 'distritos_locales', 'secciones', 'casillas',
    'partidos', 'elecciones', 'coaliciones', 'coalicion_partidos',
    'actores_politicos', 'trayectoria_politica', 'candidaturas',
    'resultados_casilla', 'casilla_totales',
    'medios_digitales', 'redes_sociales_cuentas', 'metricas_digitales_historico', 'publicaciones', 'menciones_medios'
  ];
begin
  foreach t in array tablas loop
    execute format('create policy %I_select on public.%I for select using (public.is_active_user());', t, t);
    execute format('create policy %I_insert on public.%I for insert with check (public.can_write());', t, t);
    execute format('create policy %I_update on public.%I for update using (public.can_write()) with check (public.can_write());', t, t);
    execute format('create policy %I_delete on public.%I for delete using (public.is_admin());', t, t);
  end loop;
end $$;

-- Importaciones: Consulta no tiene acceso en absoluto.
create policy importaciones_select on public.importaciones for select using (public.can_write());
create policy importaciones_insert on public.importaciones for insert with check (public.can_write());
create policy importaciones_update on public.importaciones for update using (public.can_write()) with check (public.can_write());
create policy importaciones_delete on public.importaciones for delete using (public.is_admin());

-- Auditoría: solo lectura para Administrador. La escritura ocurre
-- exclusivamente vía los triggers SECURITY DEFINER de abajo.
create policy audit_logs_select on public.audit_logs for select using (public.is_admin());

-- =============================================================================
-- Auditoría automática sobre las tablas más sensibles
-- =============================================================================
create or replace function public.log_audit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_accion text;
  v_registro_id uuid;
  v_detalles jsonb;
begin
  if tg_op = 'INSERT' then
    v_accion := 'insert';
    v_registro_id := new.id;
    v_detalles := to_jsonb(new);
  elsif tg_op = 'UPDATE' then
    v_accion := 'update';
    v_registro_id := new.id;
    v_detalles := jsonb_build_object('antes', to_jsonb(old), 'despues', to_jsonb(new));
  else
    v_accion := 'delete';
    v_registro_id := old.id;
    v_detalles := to_jsonb(old);
  end if;

  insert into public.audit_logs (usuario_id, accion, tabla_afectada, registro_id, detalles)
  values (auth.uid(), v_accion, tg_table_name, v_registro_id, v_detalles);

  return coalesce(new, old);
end;
$$;

create trigger trg_audit_profiles after update on public.profiles for each row execute function public.log_audit();
create trigger trg_audit_candidaturas after insert or update or delete on public.candidaturas for each row execute function public.log_audit();
create trigger trg_audit_resultados_casilla after insert or update or delete on public.resultados_casilla for each row execute function public.log_audit();
create trigger trg_audit_actores after insert or update or delete on public.actores_politicos for each row execute function public.log_audit();
create trigger trg_audit_importaciones after insert or update on public.importaciones for each row execute function public.log_audit();

-- =============================================================================
-- Storage: buckets 'media' (fotos/logos, público) e 'importaciones'
-- (archivos originales Excel/CSV, privado)
-- =============================================================================
create policy storage_media_select on storage.objects
  for select using (bucket_id = 'media' and public.is_active_user());
create policy storage_media_insert on storage.objects
  for insert with check (bucket_id = 'media' and public.can_write());
create policy storage_media_update on storage.objects
  for update using (bucket_id = 'media' and public.can_write());
create policy storage_media_delete on storage.objects
  for delete using (bucket_id = 'media' and public.is_admin());

create policy storage_importaciones_select on storage.objects
  for select using (bucket_id = 'importaciones' and public.can_write());
create policy storage_importaciones_insert on storage.objects
  for insert with check (bucket_id = 'importaciones' and public.can_write());
create policy storage_importaciones_delete on storage.objects
  for delete using (bucket_id = 'importaciones' and public.is_admin());
