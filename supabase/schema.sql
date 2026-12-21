-- Esquema de base de datos para Matías Parente — Estudio de Contenido
-- Aplicado en Supabase (Postgres 17) con RLS estricto, roles explícitos e índices.

create extension if not exists "pgcrypto";

-- Función utilitaria para mantener updated_at (SECURITY INVOKER + search_path fijo)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- 1. Clientes / Marcas
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  name text not null,
  handle text not null default '',
  industry text not null default '',
  primary_color text not null default '#FF5A36',
  secondary_color text not null default '#FFB800',
  accent_color text not null default '#1F1A17',
  font_family text not null default 'Bricolage Grotesque',
  tone_of_voice text not null default 'Cercano, claro y humano',
  default_hashtags text[] not null default '{}',
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_clients_owner_id on public.clients (owner_id);

drop trigger if exists trg_clients_updated_at on public.clients;
create trigger trg_clients_updated_at
  before update on public.clients
  for each row execute function public.set_updated_at();

-- 2. Reglas / Plantillas aprendidas por cliente (o globales si client_id es null)
create table if not exists public.learned_rules (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  client_id uuid references public.clients(id) on delete cascade,
  title text not null,
  instruction text not null,
  summary text not null default '',
  platform text,
  recipe_patch jsonb not null default '{}'::jsonb,
  times_used integer not null default 0,
  is_pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_learned_rules_owner_id on public.learned_rules (owner_id);
create index if not exists idx_learned_rules_client_id on public.learned_rules (client_id);

-- 3. Diseños guardados (is_published = true -> visibles en el carrusel público)
create table if not exists public.designs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  client_id uuid references public.clients(id) on delete set null,
  client_name text not null default 'Estudio',
  title text not null,
  platform text not null default 'instagram_feed',
  image_url text not null,
  caption text not null default '',
  hashtags text[] not null default '{}',
  recipe jsonb not null default '{}'::jsonb,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_designs_owner_id on public.designs (owner_id);
create index if not exists idx_designs_client_id on public.designs (client_id);
create index if not exists idx_designs_published_created on public.designs (is_published, created_at desc)
  where is_published = true;

drop trigger if exists trg_designs_updated_at on public.designs;
create trigger trg_designs_updated_at
  before update on public.designs
  for each row execute function public.set_updated_at();

-- Grants explícitos para Data API
grant usage on schema public to anon, authenticated;
grant select on table public.designs to anon;
grant select, insert, update, delete on table public.clients to authenticated;
grant select, insert, update, delete on table public.learned_rules to authenticated;
grant select, insert, update, delete on table public.designs to authenticated;

-- Habilitar Row Level Security en todas las tablas expuestas
alter table public.clients enable row level security;
alter table public.learned_rules enable row level security;
alter table public.designs enable row level security;

-- Políticas: clients (solo el dueño autenticado)
create policy "clients_select_own" on public.clients
  for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy "clients_insert_own" on public.clients
  for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "clients_update_own" on public.clients
  for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "clients_delete_own" on public.clients
  for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- Políticas: learned_rules (solo el dueño autenticado)
create policy "rules_select_own" on public.learned_rules
  for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy "rules_insert_own" on public.learned_rules
  for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "rules_update_own" on public.learned_rules
  for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "rules_delete_own" on public.learned_rules
  for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- Políticas: designs (lectura pública SOLO de los publicados; CRUD completo del dueño)
create policy "designs_select_published_anon" on public.designs
  for select to anon
  using (is_published = true);

create policy "designs_select_own_or_published" on public.designs
  for select to authenticated
  using (is_published = true or (select auth.uid()) = owner_id);

create policy "designs_insert_own" on public.designs
  for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "designs_update_own" on public.designs
  for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "designs_delete_own" on public.designs
  for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- Bucket de almacenamiento público para imágenes exportadas y logos (máx 10 MB, solo imágenes)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  10485760,
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Políticas de Storage: carpeta privada por usuario ({auth.uid()}/...)
create policy "media_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'media');

create policy "media_insert_own_folder" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "media_update_own_folder" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "media_delete_own_folder" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
