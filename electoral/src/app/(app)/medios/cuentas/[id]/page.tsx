import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { CuentaDetailClient } from "./cuenta-detail-client";
import type {
  ActorPolitico,
  MedioDigital,
  MetricaDigitalHistorico,
  Publicacion,
  RedSocialCuenta,
} from "@/types/models";

export default async function CuentaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data: cuenta } = await supabase
    .from("redes_sociales_cuentas")
    .select("*")
    .eq("id", id)
    .maybeSingle<RedSocialCuenta>();

  if (!cuenta) notFound();

  const [{ data: metricas }, { data: publicaciones }, propietario] = await Promise.all([
    supabase
      .from("metricas_digitales_historico")
      .select("*")
      .eq("cuenta_id", id)
      .order("fecha", { ascending: false })
      .returns<MetricaDigitalHistorico[]>(),
    supabase
      .from("publicaciones")
      .select("*")
      .eq("cuenta_id", id)
      .order("fecha", { ascending: false })
      .returns<Publicacion[]>(),
    cuenta.propietario_tipo === "actor"
      ? supabase
          .from("actores_politicos")
          .select("nombre_completo")
          .eq("id", cuenta.propietario_id)
          .maybeSingle<Pick<ActorPolitico, "nombre_completo">>()
      : supabase
          .from("medios_digitales")
          .select("nombre")
          .eq("id", cuenta.propietario_id)
          .maybeSingle<Pick<MedioDigital, "nombre">>(),
  ]);

  const propietarioNombre =
    propietario.data && "nombre_completo" in propietario.data
      ? propietario.data.nombre_completo
      : (propietario.data as { nombre?: string } | null)?.nombre ?? "—";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">{propietarioNombre}</h1>
        <p className="text-sm text-muted-foreground">
          {cuenta.plataforma} · {cuenta.usuario_handle ?? "sin usuario"} ·{" "}
          {cuenta.seguidores_actual.toLocaleString("es-MX")} seguidores
        </p>
      </div>
      <CuentaDetailClient
        cuentaId={id}
        metricas={metricas ?? []}
        publicaciones={publicaciones ?? []}
        role={profile.role}
      />
    </div>
  );
}
