import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Map,
  Users,
  Landmark,
  Vote,
  UploadCloud,
  Newspaper,
  FileBarChart,
  ShieldCheck,
  ScrollText,
  UserCog,
} from "lucide-react";
import type { UserRole } from "@/types/models";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: UserRole[];
  children?: { label: string; href: string; roles: UserRole[] }[];
}

const ALL: UserRole[] = ["administrador", "analista", "consulta"];
const WRITE: UserRole[] = ["administrador", "analista"];
const ADMIN: UserRole[] = ["administrador"];

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
    roles: ALL,
  },
  {
    label: "Geografía Electoral",
    href: "/geografia",
    icon: Map,
    roles: ALL,
    children: [
      { label: "Entidades y municipios", href: "/geografia", roles: ALL },
      { label: "Distritos", href: "/geografia/distritos", roles: ALL },
      { label: "Secciones y casillas", href: "/geografia/secciones", roles: ALL },
    ],
  },
  {
    label: "Actores Políticos",
    href: "/actores",
    icon: Users,
    roles: ALL,
  },
  {
    label: "Partidos y Coaliciones",
    href: "/partidos",
    icon: Landmark,
    roles: ALL,
  },
  {
    label: "Elecciones",
    href: "/elecciones",
    icon: Vote,
    roles: ALL,
  },
  {
    label: "Importar Datos",
    href: "/importar",
    icon: UploadCloud,
    roles: WRITE,
  },
  {
    label: "Medios Digitales",
    href: "/medios",
    icon: Newspaper,
    roles: ALL,
  },
  {
    label: "Reportes",
    href: "/reportes",
    icon: FileBarChart,
    roles: ALL,
  },
  {
    label: "Usuarios y Roles",
    href: "/usuarios",
    icon: UserCog,
    roles: ADMIN,
  },
  {
    label: "Auditoría",
    href: "/auditoria",
    icon: ScrollText,
    roles: ADMIN,
  },
];

export const ROLE_LABEL: Record<UserRole, string> = {
  administrador: "Administrador",
  analista: "Analista",
  consulta: "Consulta",
};

export const ROLE_BADGE_ICON: Record<UserRole, LucideIcon> = {
  administrador: ShieldCheck,
  analista: UserCog,
  consulta: Users,
};
