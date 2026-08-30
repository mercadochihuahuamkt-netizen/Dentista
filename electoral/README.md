# Plataforma de Inteligencia y Análisis Político-Electoral

Sistema administrativo para capturar y analizar actores políticos,
candidatos, partidos, medios digitales, redes sociales y resultados
electorales históricos, con importación masiva vía Excel/CSV, dashboard de
KPIs/gráficas/mapas y control de acceso por roles (Administrador, Analista,
Consulta).

Construido con **Next.js 16 (App Router) + TypeScript**, **Supabase**
(PostgreSQL + Auth + Storage + Row Level Security), **Tailwind CSS**,
componentes propios estilo shadcn/ui, **Recharts** y **TanStack Table**.

## 1. Requisitos

- Node.js 20.9+ y npm.
- Un proyecto de [Supabase](https://supabase.com) (plan gratuito es suficiente
  para empezar).

## 2. Crear y configurar el proyecto Supabase

1. Crea un proyecto nuevo en [supabase.com](https://supabase.com).
2. En **Database → Extensions**, habilita `postgis` (se usa para el
   polígono de las secciones y el mapa coroplético del dashboard). Si no
   quieres usar mapas por ahora, puedes omitir este paso y quitar la línea
   `create extension if not exists postgis;` y la columna `geom` en
   `supabase/migrations/00000000000003_geografia.sql` antes de aplicar las
   migraciones.
3. En **Authentication → Providers**, deja habilitado Email/Password.
4. En **Authentication → Emails**, configura (o deja el proveedor por
   defecto de Supabase para pruebas) el envío de correos, ya que el alta de
   usuarios desde el módulo *Usuarios y Roles* usa invitación por correo
   (`inviteUserByEmail`).
5. Aplica las migraciones SQL de `supabase/migrations/` **en orden** usando
   el SQL Editor de Supabase (copiar/pegar cada archivo, en orden numérico)
   o con la [Supabase CLI](https://supabase.com/docs/guides/cli):

   ```bash
   supabase link --project-ref <tu-project-ref>
   supabase db push
   ```

6. Copia `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y
   `SUPABASE_SERVICE_ROLE_KEY` desde **Project Settings → API**.

## 3. Configurar el proyecto local

```bash
cp .env.local.example .env.local
# pega tus credenciales de Supabase en .env.local

npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

**El primer usuario que se registre queda automáticamente como
Administrador** (ver trigger `handle_new_user` en la migración de
`profiles`). Como todavía no hay pantalla de auto-registro pública (el
sistema es de uso interno), da de alta ese primer usuario directamente
desde el dashboard de Supabase: **Authentication → Users → Add user**, con
la casilla "Auto Confirm User" activada. Ese usuario podrá iniciar sesión
en `/login` y, desde ahí, invitar al resto del equipo desde **Usuarios y
Roles**.

## 4. Roles y permisos

| Rol | Alcance |
|---|---|
| **Administrador** | Control total: CRUD en todos los módulos, gestión de usuarios/roles y auditoría. |
| **Analista** | Captura, edición y análisis (crear/editar en todos los módulos de datos, incluida la importación), sin poder eliminar registros ni gestionar usuarios. |
| **Consulta** | Solo lectura: dashboard, listados y perfiles, sin acceso a edición, importación ni administración. |

Los permisos se aplican en dos capas: la UI oculta/deshabilita acciones
según el rol, y **Row Level Security en PostgreSQL** los hace cumplir de
forma independiente de la UI (ver `supabase/migrations/*rls*`).

## 5. Estructura del proyecto

```
src/
├── app/
│   ├── login/                 # autenticación
│   └── (app)/                 # área autenticada (sidebar + topbar)
│       ├── page.tsx            # dashboard principal
│       ├── geografia/          # entidades, municipios, distritos, secciones, casillas
│       ├── actores/            # actores políticos, trayectoria, candidaturas, perfil
│       ├── partidos/           # partidos y coaliciones
│       ├── elecciones/         # procesos electorales y resultados por casilla
│       ├── importar/           # asistente de importación Excel/CSV
│       ├── medios/             # medios digitales, redes sociales, menciones
│       ├── usuarios/           # gestión de usuarios y roles (solo Admin)
│       ├── auditoria/          # bitácora de cambios (solo Admin)
│       └── perfil/             # cuenta propia
├── components/
│   ├── ui/                    # componentes base (botones, tablas, diálogos...)
│   ├── layout/                 # sidebar y topbar
│   ├── dashboard/               # tarjetas KPI y gráficas
│   └── data-table/              # tabla genérica + diálogo de alta/edición reutilizable
├── lib/
│   ├── supabase/                # clientes browser/server/middleware/admin
│   ├── import/                  # motor de importación (parseo, mapeo, validación)
│   ├── validations/              # esquemas zod por módulo
│   └── queries/                  # consultas de datos para el dashboard
└── types/models.ts             # tipos de dominio (reflejan el esquema SQL)

supabase/migrations/            # esquema completo + RLS + vistas, en orden numérico
```

## 6. Importación de Excel/CSV

El módulo **Importar Datos** (`/importar`) soporta 4 tipos de carga:
resultados por casilla, lista nominal, catálogo de secciones y catálogo de
casillas. Flujo: subir archivo → mapear columnas (con auto-detección de
encabezados) → validar (reporta filas válidas/con error) → confirmar
(inserción en lotes). El archivo original se conserva en el bucket privado
`importaciones` de Supabase Storage para trazabilidad.

## 7. Scripts

```bash
npm run dev      # servidor de desarrollo
npm run build    # build de producción
npm run start    # servidor de producción
npm run lint     # ESLint
npx tsc --noEmit # chequeo de tipos
```

## 8. Despliegue

- **Frontend**: Vercel (o cualquier plataforma compatible con Next.js App
  Router), configurando las mismas variables de entorno de `.env.local`.
- **Backend**: Supabase Cloud ya aloja la base de datos, autenticación y
  storage; no requiere infraestructura adicional.

## 9. Próximos pasos sugeridos

- Cargar el catálogo geográfico real (entidad, municipios, distritos,
  secciones, casillas) vía el importador antes de cargar resultados.
- Configurar un proveedor de correo transaccional propio en Supabase Auth
  para las invitaciones de usuarios en producción.
- Si se activa el mapa coroplético, cargar los polígonos GeoJSON de
  secciones en la columna `secciones.geom` (fuente pública: Marco
  Geográfico Electoral del INE/INEGI).
