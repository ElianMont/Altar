# 🙏 Altar de Oración

Aplicación web (PWA) para organizar mensualmente a los hermanos que participan en el Altar de
Oración: flyer, tema mensual, temas semanales, calendario de reservas (lunes a viernes),
confirmación, recordatorios y envío de WhatsApp — todo administrable desde un panel protegido.

**Stack:** Next.js (App Router, JavaScript puro) · Tailwind CSS · Supabase (PostgreSQL, Auth,
Storage) · Vercel · PWA instalable en iPhone.

---

## 1. Requisitos

- Node.js 18.18 o superior (recomendado 20+)
- Una cuenta gratuita en [supabase.com](https://supabase.com)
- Una cuenta en [vercel.com](https://vercel.com) (para producción)

## 2. Instalar Node.js

Descarga e instala Node.js LTS desde [nodejs.org](https://nodejs.org). Verifica con:

```bash
node -v
npm -v
```

## 3. Instalar dependencias del proyecto

```bash
npm install
```

## 4. Crear el proyecto en Supabase

1. Ingresa a [supabase.com](https://supabase.com) → **New Project**.
2. Elige nombre, contraseña de base de datos y región.
3. Espera a que el proyecto termine de aprovisionarse (1-2 minutos).

## 5. Ejecutar el SQL del esquema

1. En el panel de Supabase, ve a **SQL Editor → New query**.
2. Copia y pega **todo** el contenido de [`sql/schema.sql`](sql/schema.sql).
3. Ejecuta (▶). Esto crea:
   - Tablas: `profiles`, `altar_months`, `weekly_themes`, `reservations`, `reminders`,
     `settings`, `push_subscriptions`.
   - El índice único parcial anti-doble-reserva.
   - Row Level Security (RLS) y las funciones RPC públicas.
   - Los buckets de Storage (`flyers`, `weekly-images`, `branding`, `worship-audio`).
   - Una fila inicial en `settings` con Panamá (+507) como país por defecto.

> Si el proyecto ya fue creado antes de agregar música de fondo, ejecuta además
> [`sql/add_worship_audio_settings.sql`](sql/add_worship_audio_settings.sql) una sola vez en el
> SQL Editor. Esta migración agrega las columnas de configuración del audio y crea el bucket
> público `worship-audio`.

## 6. Tablas (resumen del modelo)

| Tabla | Propósito |
|---|---|
| `profiles` | Usuarios administradores (vinculados a `auth.users`) |
| `altar_months` | Un registro por Mes+Año, con tema, flyer y horario. Puede haber **varios** con `active=true` a la vez |
| `weekly_themes` | Temas por semana laboral, vinculados a un mes |
| `reservations` | Reservas de los hermanos; único índice activo por `(mes, fecha)` |
| `reminders` | Recordatorio generado automáticamente al reservar |
| `settings` | Fila única: iglesia, país, plantillas de WhatsApp y configuración del audio |
| `push_subscriptions` | Suscripciones Web Push de administradores |

## 7. Row Level Security (RLS)

- **Lectura pública (anon):** `altar_months` (solo el mes activo), `weekly_themes` (del mes
  activo) y `settings` (no contiene secretos).
- **`reservations` / `reminders` / `push_subscriptions`: sin políticas para `anon`/`authenticated`.**
  Nadie puede leer nombres ni celulares directamente vía la API pública de Supabase.
- El frontend público solo conoce disponibilidad a través de la función `get_reserved_dates()`
  (devuelve fechas, nunca nombres) y `get_my_reservation()` (devuelve solo la reserva que
  coincide exactamente con el celular consultado).
- Todas las escrituras (crear reserva, administración) pasan por **Route Handlers de Next.js**
  (`app/api/**`) que usan la **Service Role Key**, nunca expuesta al navegador.

## 8. Storage

Los buckets `flyers`, `weekly-images`, `branding` y `worship-audio` se crean como públicos
(lectura). Las subidas y eliminaciones solo ocurren desde el servidor (Service Role), con
validación de tipo MIME, extensión y tamaño máximo. Las imágenes permiten hasta 5MB; el MP3
de música de fondo permite hasta 60MB.

## 9. Authentication y creación del primer administrador

1. En Supabase: **Authentication → Users → Add user** (correo + contraseña).
2. El trigger `on_auth_user_created` crea automáticamente su fila en `profiles` con
   `role = 'admin'`.
3. Para convertirlo en `superadmin` (opcional), ejecuta en el SQL Editor:
   ```sql
   update public.profiles set role = 'superadmin' where email = 'correo@dominio.com';
   ```
4. Ingresa a `/admin/login` con ese correo y contraseña.

## 10. Variables de entorno

Copia `.env.example` a `.env.local`:

```bash
cp .env.example .env.local
```

Completa:

- `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase → Settings → API.
- `SUPABASE_SERVICE_ROLE_KEY` — la misma pantalla, sección "service_role" (secreta, **solo
  servidor**, nunca debe llevar el prefijo `NEXT_PUBLIC_`).
- `NEXT_PUBLIC_VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` — genera con:
  ```bash
  npx web-push generate-vapid-keys
  ```
- `NEXT_PUBLIC_APP_URL` — URL pública de la app (`http://localhost:3000` en desarrollo).

`.env.local` nunca se sube al repositorio (ver `.gitignore`).

## 11. Desarrollo local

```bash
npm run dev
```

Abre `http://localhost:3000` (público) y `http://localhost:3000/admin/login` (administración).

> Nota: los iconos PWA ya están generados en `public/icons/`. Si deseas regenerarlos:
> `npm run generate:icons`.

## 12. Build de producción

```bash
npm run build
npm start
```

`npm run build` debe finalizar sin errores antes de desplegar.

## 13. Reservas simultáneas (anti doble-reserva)

La garantía real vive en PostgreSQL: un **índice único parcial**
`reservations_unique_active_date` sobre `(altar_month_id, reservation_date)` donde
`status = 'confirmed'`. Si dos personas reservan el mismo día al mismo tiempo, la base de datos
solo permite que una de las dos inserciones tenga éxito; la segunda recibe el error `23505`
(unique_violation), que `app/api/reservations/route.js` captura y traduce a un mensaje 409:
"Lo sentimos, esta fecha acaba de ser reservada...". El frontend nunca decide esto por sí solo.

Liberar una reserva no borra el historial: cambia su `status` a `cancelled`, lo que libera el
índice único para que la fecha pueda volver a reservarse.

## 14. Configuración de país (multi-país, sin hardcodear)

Desde `/admin/settings` → **País predeterminado** puedes definir país, bandera, código ISO,
código internacional y longitud del número local. Todo el frontend (`PhoneInput`, validaciones,
WhatsApp) lee esta configuración desde la tabla `settings`; ningún componente asume un país fijo.

## 15. Panamá +507 por defecto

El seed de `settings` en `sql/schema.sql` inserta Panamá (`PA`, `+507`, 8 dígitos, 🇵🇦) como
configuración inicial. Cambiarla desde Administración no afecta las reservas ya guardadas: cada
reserva conserva su propio `country` / `country_code` / `phone` tal como se creó.

## 16. Normalización de teléfonos

`utils/phone.js` expone funciones genéricas (no atadas a ningún país):

- `normalizePhone(valor, country)` — acepta `61234567`, `6123-4567`, `6123 4567`,
  `+507 61234567`, `50761234567`, etc., y siempre devuelve el número local limpio.
- `formatPhone`, `getInternationalPhone`, `getDialablePhone`, `buildWhatsAppUrl`.

## 17. WhatsApp (gratuito, sin Business API)

Se usa `wa.me/{country_code}{phone}?text=...` con `encodeURIComponent`. El administrador es quien
pulsa "Enviar" y despacha el mensaje manualmente desde su WhatsApp. Las plantillas de confirmación
y recordatorio son editables en `/admin/settings` con variables `{{nombre}}`, `{{fecha}}`,
`{{hora}}`, `{{modalidad}}`, `{{tema_mensual}}`, `{{tema_semanal}}`, `{{versiculo_semanal}}`,
`{{cuando}}`.

## 18. Tema mensual y temas semanales

Desde `/admin/months/[id]` se edita el tema/versículo/descripción del mes y, debajo, la app
**detecta automáticamente** las semanas laborales (lunes-viernes) del mes/año seleccionado
(`services/months.service.js` → `suggestWeeksForMonth`) para que solo completes tema, versículo,
descripción e imagen opcional de cada semana. El hermano nunca elige el tema: se calcula
automáticamente según la fecha elegida (`utils/date.js` → `resolveWeekForDate`).

## 19. Flyer del mes

JPG/JPEG/PNG/WEBP, máximo 5MB, validado por MIME + extensión + tamaño en cliente y servidor.
Subir/cambiar/eliminar no afecta las reservas existentes.

## 20. Recordatorios

Al confirmarse una reserva se crea automáticamente un `reminder` con fecha =
`reservation_date - reminder_days_before` (configurable por mes: 1, 2 o 3 días antes). El panel
muestra una campana 🔔 con el conteo de recordatorios pendientes (`reminder_date <= hoy`); cada
uno permite enviar el WhatsApp y luego marcarlo como enviado (guarda fecha, hora y administrador).

## 21. PWA

- `app/manifest.js` genera `/manifest.webmanifest` (`display: standalone`, iconos 192/512 y
  maskable, `theme_color`, `background_color`).
- `public/sw.js` — Service Worker con cache de assets estáticos y soporte de Web Push.
- Iconos en `public/icons/` (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`,
  `apple-touch-icon.png`).

## 27. Música de fondo configurable

Desde `/admin/settings` → **Música de fondo** puedes:

- Activar o desactivar la reproducción.
- Ajustar el volumen.
- Subir un archivo MP3 personalizado.
- Eliminar el archivo personalizado para liberar espacio en Storage.

La configuración se guarda en `settings` y el reproductor usa el MP3 personalizado cuando existe;
si no existe, utiliza `public/worship-background.mp3` como respaldo. Los navegadores móviles
pueden requerir el primer toque en la pantalla de bienvenida antes de iniciar audio. Una vez
iniciado, se reproduce continuamente mientras el app permanezca abierta.

## Política de versiones

- Cada modificación realizada en el proyecto debe actualizar la versión antes de ser publicada.
- La versión visible en el panel de Administración debe coincidir con `package.json`,
  `package-lock.json` y `APP_VERSION`.
- Para publicar una versión: actualiza la versión, compila con `npm run build`, crea un commit,
  crea el tag correspondiente (`vX.Y.Z`) y súbelo a GitHub junto con el commit.

## 22. iPhone

- Instalación: Safari → **Compartir** → **Agregar a pantalla de inicio** (se muestra un aviso en
  pantalla la primera vez que se abre desde Safari en iOS y no está instalada).
- `viewport-fit=cover` + `env(safe-area-inset-*)` en `app/globals.css` y componentes clave para
  respetar el notch/Dynamic Island y la barra inferior.
- Diseño mobile-first pensado para uso con una sola mano.

## 23. Notificaciones (Web Push)

Los recordatorios internos (campana/badge) **funcionan siempre**, con o sin Web Push. Web Push es
un extra opcional para administradores: en `/admin/settings` → **Notificaciones**, el botón
"Activar notificaciones" solicita el permiso del navegador solo cuando se pulsa (nunca
automáticamente) y registra la suscripción en `push_subscriptions`.

## 24. Desplegar en Vercel

1. Sube el proyecto a un repositorio Git (GitHub/GitLab/Bitbucket).
2. En Vercel: **New Project** → importa el repositorio.
3. En **Settings → Environment Variables**, agrega las mismas variables de `.env.example` con sus
   valores reales de producción (nunca subas `.env.local` al repositorio).
4. Deploy. Vercel detecta Next.js automáticamente (`npm run build` / `npm start`).

## 25. Dominio propio

En Vercel: **Settings → Domains → Add**, sigue las instrucciones DNS de tu proveedor. Actualiza
`NEXT_PUBLIC_APP_URL` a la URL final.

## 26. Historial de meses

Activar o desactivar un mes (`/admin/months` → abrir un mes → **Activar mes**) nunca elimina meses
ni reservas anteriores; el historial completo queda disponible en `/admin/months`.

**Varios meses activos a la vez:** la app admite tener más de un mes con `active = true`
simultáneamente (por ejemplo, terminando el mes en curso mientras ya se abren las reservas del
siguiente). Cuando eso ocurre:

- El frontend público muestra un selector para que el hermano elija en qué mes desea reservar.
- El panel de Administración agrupa las reservas por mes y semana, con un filtro de mes, y el
  dashboard muestra una tarjeta de ocupación por cada mes activo.
- Cada reserva conserva el horario, la modalidad y el tema del mes al que pertenece, por lo que los
  mensajes de WhatsApp se generan con los datos correctos de su propio mes.

---

## Estructura de carpetas

```
app/                     Rutas (App Router) y Route Handlers
  admin/(dashboard)/      Panel protegido: dashboard, meses, reservas, configuración
  admin/login/            Login (fuera del layout del panel)
  api/                     Endpoints server-side (service role)
components/              UI reutilizable
lib/                     Clientes de Supabase y constantes
services/                Acceso a datos (una función = una operación de negocio)
utils/                   phone.js, date.js, validation.js (sin lógica atada a un país)
sql/schema.sql           Esquema completo, RLS, funciones RPC, seeds
sql/add_worship_audio_settings.sql  Migración para proyectos creados antes del audio configurable
public/                  Manifest, Service Worker, iconos, imagen del templo y audio base
scripts/generate-icons.js  Generador de iconos PWA sin dependencias
```
