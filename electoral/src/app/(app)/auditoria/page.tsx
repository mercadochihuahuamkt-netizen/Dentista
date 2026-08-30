import { createClient } from "@/lib/supabase/server";
import { requireProfile, requireRole } from "@/lib/auth";
import { AuditoriaClient } from "./auditoria-client";
import type { AuditLog } from "@/types/models";

export const metadata = { title: "Auditoría" };

type AuditLogRow = AuditLog & { profiles: { full_name: string | null; email: string | null } | null };

export default async function AuditoriaPage() {
  const profile = await requireProfile();
  requireRole(profile, ["administrador"]);

  const supabase = await createClient();
  const { data: logs } = await supabase
    .from("audit_logs")
    .select("*, profiles(full_name, email)")
    .order("created_at", { ascending: false })
    .limit(500)
    .returns<AuditLogRow[]>();

  const logsConNombre = (logs ?? []).map((l) => ({
    ...l,
    usuario_nombre: l.profiles?.full_name ?? l.profiles?.email ?? "Sistema",
  }));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Auditoría</h1>
        <p className="text-sm text-muted-foreground">
          Bitácora de cambios sobre usuarios, candidaturas, resultados e importaciones.
        </p>
      </div>
      <AuditoriaClient logs={logsConNombre} />
    </div>
  );
}
