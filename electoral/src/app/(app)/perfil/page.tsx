import { requireProfile } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ProfileForm } from "./profile-form";
import { PasswordForm } from "./password-form";

export const metadata = { title: "Mi cuenta" };

function initials(name: string | null) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "U";
}

export default async function PerfilPage() {
  const profile = await requireProfile();

  return (
    <div className="max-w-xl space-y-6">
      <div className="flex items-center gap-4">
        <Avatar className="size-14">
          <AvatarFallback className="text-base">{initials(profile.full_name)}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-xl font-semibold">{profile.full_name ?? profile.email}</h1>
          <div className="mt-1 flex items-center gap-2">
            <Badge variant="secondary">{ROLE_LABEL[profile.role]}</Badge>
            <span className="text-sm text-muted-foreground">{profile.email}</span>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Datos de la cuenta</CardTitle>
        </CardHeader>
        <CardContent>
          <ProfileForm defaultFullName={profile.full_name ?? ""} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Cambiar contraseña</CardTitle>
        </CardHeader>
        <CardContent>
          <PasswordForm />
        </CardContent>
      </Card>
    </div>
  );
}
