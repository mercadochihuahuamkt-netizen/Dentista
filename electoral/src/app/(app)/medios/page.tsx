import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { MediosClient } from "./medios-client";
import type {
  ActorPolitico,
  Entidad,
  MedioDigital,
  MencionMedio,
  Partido,
  RedSocialCuenta,
} from "@/types/models";

export const metadata = { title: "Medios Digitales" };

type MencionRow = MencionMedio & {
  medios_digitales: { nombre: string } | null;
  actores_politicos: { nombre_completo: string } | null;
  partidos: { siglas: string } | null;
};

export default async function MediosPage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  const [
    { data: medios },
    { data: cuentas },
    { data: mencionesRaw },
    { data: entidades },
    { data: actores },
    { data: partidos },
  ] = await Promise.all([
    supabase.from("medios_digitales").select("*").order("nombre").returns<MedioDigital[]>(),
    supabase
      .from("redes_sociales_cuentas")
      .select("*")
      .order("seguidores_actual", { ascending: false })
      .returns<RedSocialCuenta[]>(),
    supabase
      .from("menciones_medios")
      .select("*, medios_digitales(nombre), actores_politicos(nombre_completo), partidos(siglas)")
      .order("fecha", { ascending: false })
      .returns<MencionRow[]>(),
    supabase.from("entidades").select("*").order("nombre").returns<Entidad[]>(),
    supabase
      .from("actores_politicos")
      .select("*")
      .order("nombre_completo")
      .returns<ActorPolitico[]>(),
    supabase.from("partidos").select("*").order("siglas").returns<Partido[]>(),
  ]);

  const actoresMap = new Map((actores ?? []).map((a) => [a.id, a.nombre_completo]));
  const mediosMap = new Map((medios ?? []).map((m) => [m.id, m.nombre]));

  const cuentasConPropietario = (cuentas ?? []).map((c) => ({
    ...c,
    propietario_nombre:
      c.propietario_tipo === "actor"
        ? (actoresMap.get(c.propietario_id) ?? "—")
        : (mediosMap.get(c.propietario_id) ?? "—"),
  }));

  const mencionesConNombres = (mencionesRaw ?? []).map((m) => ({
    ...m,
    medio_nombre: m.medios_digitales?.nombre ?? "—",
    actor_nombre: m.actores_politicos?.nombre_completo ?? null,
    partido_siglas: m.partidos?.siglas ?? null,
  }));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Medios Digitales</h1>
        <p className="text-sm text-muted-foreground">
          Medios, redes sociales y menciones de actores y partidos.
        </p>
      </div>
      <MediosClient
        medios={medios ?? []}
        cuentas={cuentasConPropietario}
        menciones={mencionesConNombres}
        entidades={entidades ?? []}
        actores={actores ?? []}
        partidos={partidos ?? []}
        role={profile.role}
      />
    </div>
  );
}
