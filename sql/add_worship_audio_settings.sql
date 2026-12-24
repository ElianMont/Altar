alter table public.settings
  add column if not exists worship_audio_url text,
  add column if not exists worship_audio_enabled boolean not null default true,
  add column if not exists worship_audio_volume smallint not null default 35;

alter table public.settings
  drop constraint if exists settings_worship_audio_volume_check,
  add constraint settings_worship_audio_volume_check
  check (worship_audio_volume between 0 and 100);

insert into storage.buckets (id, name, public)
values ('worship-audio', 'worship-audio', true)
on conflict (id) do nothing;

drop policy if exists "public_assets_read" on storage.objects;
create policy "public_assets_read" on storage.objects
  for select using (
    bucket_id in ('flyers', 'weekly-images', 'branding', 'worship-audio')
  );
