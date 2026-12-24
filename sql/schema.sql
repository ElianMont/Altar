-- ==========================================================
-- ALTAR DE ORACION - Esquema de base de datos (Supabase/PostgreSQL)
-- Ejecutar completo en: Supabase Dashboard > SQL Editor
-- ==========================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------
-- 1. profiles (perfil de cada usuario de Supabase Auth)
-- ----------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'admin' check (role in ('admin', 'superadmin')),
  created_at timestamptz not null default now()
);

-- Crea automaticamente un profile cuando se registra un usuario en auth.users
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ----------------------------------------------------------
-- 2. altar_months
-- ----------------------------------------------------------
create table if not exists public.altar_months (
  id uuid primary key default gen_random_uuid(),
  month smallint not null check (month between 1 and 12),
  year smallint not null check (year between 2000 and 2100),
  active boolean not null default false,
  monthly_theme text not null,
  monthly_verse text not null,
  monthly_description text,
  flyer_url text,
  start_time text not null default '5:00 a. m.',
  meeting_type text not null default 'Zoom',
  meeting_url text,
  reminder_days_before smallint not null default 1 check (reminder_days_before between 1 and 3),
  created_at timestamptz not null default now(),
  unique (month, year)
);

create index if not exists idx_altar_months_active on public.altar_months (active) where active = true;

-- Permite que varios meses queden activos simultaneamente.
-- El frontend ya resuelve la seleccion del mes cuando hay multiples activos.
drop trigger if exists trg_single_active_month on public.altar_months;
drop function if exists public.enforce_single_active_month();

-- ----------------------------------------------------------
-- 3. weekly_themes
-- ----------------------------------------------------------
create table if not exists public.weekly_themes (
  id uuid primary key default gen_random_uuid(),
  altar_month_id uuid not null references public.altar_months (id) on delete cascade,
  week_number smallint not null,
  start_date date not null,
  end_date date not null,
  theme text not null,
  verse text not null,
  description text,
  image_url text,
  created_at timestamptz not null default now(),
  unique (altar_month_id, week_number),
  check (end_date >= start_date)
);

create index if not exists idx_weekly_themes_month on public.weekly_themes (altar_month_id);
create index if not exists idx_weekly_themes_dates on public.weekly_themes (altar_month_id, start_date, end_date);

-- ----------------------------------------------------------
-- 4. reservations
-- ----------------------------------------------------------
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  altar_month_id uuid not null references public.altar_months (id) on delete cascade,
  weekly_theme_id uuid references public.weekly_themes (id) on delete set null,
  reservation_date date not null,
  full_name text not null,
  country text not null default 'PA',
  country_code text not null default '507',
  phone text not null,
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- Anti doble-reserva real: indice unico PARCIAL solo sobre reservas activas.
-- Al "liberar" una fecha se marca status='cancelled' (no se borra el historial)
-- y el indice permite que la fecha vuelva a reservarse.
create unique index if not exists reservations_unique_active_date
  on public.reservations (altar_month_id, reservation_date)
  where (status = 'confirmed');

create index if not exists idx_reservations_month on public.reservations (altar_month_id);
create index if not exists idx_reservations_phone on public.reservations (country_code, phone);

-- No permitir reservar sabado/domingo a nivel de base de datos
create or replace function public.enforce_business_day()
returns trigger
language plpgsql
as $$
begin
  if extract(isodow from new.reservation_date) in (6, 7) then
    raise exception 'No se puede reservar sabados ni domingos' using errcode = '23514';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_business_day on public.reservations;
create trigger trg_business_day
  before insert or update of reservation_date on public.reservations
  for each row execute procedure public.enforce_business_day();

-- ----------------------------------------------------------
-- 5. reminders
-- ----------------------------------------------------------
create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  reservation_id uuid not null references public.reservations (id) on delete cascade,
  reminder_date date not null,
  status text not null default 'pending' check (status in ('pending', 'sent')),
  sent_at timestamptz,
  sent_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  unique (reservation_id)
);

create index if not exists idx_reminders_status on public.reminders (status, reminder_date);

-- ----------------------------------------------------------
-- 6. settings (fila unica de configuracion general)
-- ----------------------------------------------------------
create table if not exists public.settings (
  id boolean primary key default true constraint settings_singleton check (id = true),
  church_name text not null default 'Iglesia',
  logo_url text,
  worship_audio_url text,
  worship_audio_enabled boolean not null default true,
  worship_audio_volume smallint not null default 35 check (worship_audio_volume between 0 and 100),
  default_country text not null default 'Panama',
  default_country_iso text not null default 'PA',
  default_country_code text not null default '507',
  default_phone_length smallint not null default 8,
  default_country_flag text not null default '🇵🇦',
  whatsapp_confirmation_template text not null default
    E'*Altar de Oracion*\n\nHola {{nombre}},\n\nTu participacion ha sido confirmada exitosamente.\n\n*Detalle de tu asignacion*\n- Fecha: {{fecha}}\n- Hora: {{hora}}\n- Modalidad: {{modalidad}}\n\n*Enfoque espiritual*\n- Tema del mes: {{tema_mensual}}\n- Tema semanal: {{tema_semanal}}\n- Versiculo: {{versiculo_semanal}}\n\nGracias por servir con fidelidad.\nDios te bendiga.',
  whatsapp_reminder_template text not null default
    E'*Recordatorio | Altar de Oracion*\n\nHola {{nombre}},\n\nEste es un recordatorio: te corresponde participar {{cuando}} en el Altar de Oracion.\n\n*Detalle de tu participacion*\n- Fecha: {{fecha}}\n- Hora: {{hora}}\n- Modalidad: {{modalidad}}\n\n*Enfoque espiritual*\n- Tema del mes: {{tema_mensual}}\n- Tema semanal: {{tema_semanal}}\n- Versiculo: {{versiculo_semanal}}\n\nTe animamos a prepararte con oracion y anticipacion.\nBendiciones.',
  notifications_enabled boolean not null default false,
  created_at timestamptz not null default now()
);

insert into public.settings (id) values (true) on conflict (id) do nothing;

alter table public.settings
  add column if not exists worship_audio_url text,
  add column if not exists worship_audio_enabled boolean not null default true,
  add column if not exists worship_audio_volume smallint not null default 35;

alter table public.settings
  drop constraint if exists settings_worship_audio_volume_check,
  add constraint settings_worship_audio_volume_check
  check (worship_audio_volume between 0 and 100);

-- ----------------------------------------------------------
-- 7. push_subscriptions (Web Push para administradores)
-- ----------------------------------------------------------
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

-- ==========================================================
-- ROW LEVEL SECURITY
-- ==========================================================
-- Estrategia: todas las escrituras (reservas, administracion) pasan por
-- Route Handlers de Next.js usando la Service Role Key (que ignora RLS).
-- El cliente anonimo (frontend publico) solo puede LEER datos no sensibles
-- directamente, y nunca lee la tabla reservations/reminders/push_subscriptions
-- directamente: usa funciones RPC "security definer" que exponen unicamente
-- lo estrictamente necesario (disponibilidad, o la reserva propia por celular).

alter table public.profiles enable row level security;
alter table public.altar_months enable row level security;
alter table public.weekly_themes enable row level security;
alter table public.reservations enable row level security;
alter table public.reminders enable row level security;
alter table public.settings enable row level security;
alter table public.push_subscriptions enable row level security;

-- profiles: cada usuario ve su propio perfil; el service role (admin API) ve todo
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

-- altar_months: lectura publica solo del mes activo; lectura total para
-- usuarios autenticados (panel admin, historial)
create policy "altar_months_public_active" on public.altar_months
  for select using (active = true);

create policy "altar_months_authenticated_all" on public.altar_months
  for select using (auth.role() = 'authenticated');

-- weekly_themes: lectura publica de temas del mes activo
create policy "weekly_themes_public_active_month" on public.weekly_themes
  for select using (
    exists (
      select 1 from public.altar_months m
      where m.id = weekly_themes.altar_month_id and m.active = true
    )
  );

create policy "weekly_themes_authenticated_all" on public.weekly_themes
  for select using (auth.role() = 'authenticated');

-- settings: lectura publica (no contiene secretos, solo configuracion de UI)
create policy "settings_public_read" on public.settings
  for select using (true);

-- reservations / reminders / push_subscriptions: SIN policies de select/insert
-- para 'anon'/'authenticated' -> solo accesibles via service role (Route Handlers)
-- o via las funciones RPC de abajo. Esto evita cualquier fuga de nombre/celular.

-- ==========================================================
-- FUNCIONES RPC (SECURITY DEFINER) para el frontend publico
-- ==========================================================

-- Devuelve SOLO fecha + estado de reservas activas de un mes (sin datos personales)
create or replace function public.get_reserved_dates(p_altar_month_id uuid)
returns table (reservation_date date)
language sql
security definer
set search_path = public
stable
as $$
  select r.reservation_date
  from public.reservations r
  where r.altar_month_id = p_altar_month_id
    and r.status = 'confirmed';
$$;

grant execute on function public.get_reserved_dates(uuid) to anon, authenticated;

-- Permite a un hermano consultar UNICAMENTE su propia reserva por celular exacto.
-- Devuelve ademas los datos de despliegue (tema/versiculo/horario) ya unidos,
-- para no tener que exponer altar_months/weekly_themes de meses inactivos.
create or replace function public.get_my_reservation(
  p_country_code text,
  p_phone text
)
returns table (
  reservation_date date,
  full_name text,
  status text,
  start_time text,
  meeting_type text,
  meeting_url text,
  monthly_theme text,
  monthly_verse text,
  weekly_theme text,
  weekly_verse text
)
language sql
security definer
set search_path = public
stable
as $$
  select
    r.reservation_date,
    r.full_name,
    r.status,
    m.start_time,
    m.meeting_type,
    m.meeting_url,
    m.monthly_theme,
    m.monthly_verse,
    w.theme as weekly_theme,
    w.verse as weekly_verse
  from public.reservations r
  join public.altar_months m on m.id = r.altar_month_id
  left join public.weekly_themes w on w.id = r.weekly_theme_id
  where r.country_code = p_country_code
    and r.phone = p_phone
    and r.status = 'confirmed'
  order by r.reservation_date desc
  limit 5;
$$;

grant execute on function public.get_my_reservation(text, text) to anon, authenticated;

-- ==========================================================
-- STORAGE BUCKETS
-- ==========================================================
insert into storage.buckets (id, name, public)
values ('flyers', 'flyers', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('weekly-images', 'weekly-images', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('branding', 'branding', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('worship-audio', 'worship-audio', true)
on conflict (id) do nothing;

-- Lectura publica de los archivos (flyers/temas/logo son publicos por diseño)
drop policy if exists "public_assets_read" on storage.objects;
create policy "public_assets_read" on storage.objects
  for select using (bucket_id in ('flyers', 'weekly-images', 'branding', 'worship-audio'));

-- Las subidas/eliminaciones se hacen SIEMPRE desde Route Handlers con
-- service role key, por lo que no se agregan policies de insert/update/delete
-- para 'anon'/'authenticated' en storage.objects.

-- ==========================================================
-- SEED: crear administrador
-- ==========================================================
-- 1) Crear el usuario desde Supabase Dashboard > Authentication > Users > Add user
--    (o con supabase.auth.admin.createUser en un script server-side).
-- 2) El trigger on_auth_user_created crea automaticamente su fila en profiles
--    con role='admin'. Para ascenderlo a superadmin:
--    update public.profiles set role = 'superadmin' where email = 'correo@dominio.com';
