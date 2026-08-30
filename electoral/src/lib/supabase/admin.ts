import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Cliente con la service role key: bypassa RLS por completo. Úsalo
 * exclusivamente en Server Actions/Route Handlers para operaciones que
 * requieren privilegios de administrador (crear usuarios en Supabase Auth,
 * etc.), nunca en código que se ejecute en el navegador.
 */
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
