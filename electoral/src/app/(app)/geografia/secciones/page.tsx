import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { SeccionesClient } from "./secciones-client";
import type {
  Casilla,
  DistritoFederal,
  DistritoLocal,
  Entidad,
  Municipio,
  Seccion,
} from "@/types/models";

export const metadata = { title: "Secciones y Casillas" };

type SeccionRow = Seccion & {
  municipios: { nombre: string } | null;
  entidades: { nombre: string } | null;
};
type CasillaRow = Casilla & { secciones: { clave_seccion: string } | null };

export default async function SeccionesPage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  const [
    { data: secciones },
    { data: casillas },
    { data: entidades },
    { data: municipios },
    { data: distritosFederales },
    { data: distritosLocales },
  ] = await Promise.all([
    supabase
      .from("secciones")
      .select("*, municipios(nombre), entidades(nombre)")
      .order("clave_seccion")
      .returns<SeccionRow[]>(),
    supabase
      .from("casillas")
      .select("*, secciones(clave_seccion)")
      .order("numero")
      .returns<CasillaRow[]>(),
    supabase.from("entidades").select("*").order("nombre").returns<Entidad[]>(),
    supabase.from("municipios").select("*").order("nombre").returns<Municipio[]>(),
    supabase
      .from("distritos_federales")
      .select("*")
      .order("numero")
      .returns<DistritoFederal[]>(),
    supabase
      .from("distritos_locales")
      .select("*")
      .order("numero")
      .returns<DistritoLocal[]>(),
  ]);

  const seccionesConNombre = (secciones ?? []).map((s) => ({
    ...s,
    municipio_nombre: s.municipios?.nombre ?? "—",
    entidad_nombre: s.entidades?.nombre ?? "—",
  }));

  const casillasConSeccion = (casillas ?? []).map((c) => ({
    ...c,
    seccion_clave: c.secciones?.clave_seccion ?? "—",
  }));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Secciones y Casillas</h1>
        <p className="text-sm text-muted-foreground">
          Unidades geográficas mínimas para la captura de resultados.
        </p>
      </div>
      <SeccionesClient
        secciones={seccionesConNombre}
        casillas={casillasConSeccion}
        entidades={entidades ?? []}
        municipios={municipios ?? []}
        distritosFederales={distritosFederales ?? []}
        distritosLocales={distritosLocales ?? []}
        role={profile.role}
      />
    </div>
  );
}
