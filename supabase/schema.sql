-- =============================================================
-- Azzam Daniswara Portfolio - Supabase Database & Storage Setup
-- Run this entire script inside Supabase Dashboard -> SQL Editor
-- =============================================================

create extension if not exists "pgcrypto";

-- 1. Projects table
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  service_1 text not null,
  service_2 text not null,
  cover_image text not null,
  role text not null default 'Web Developer',
  client text not null,
  project_type text not null,
  overview text not null,
  project_url text not null default '',
  gallery jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects
  add column if not exists project_url text not null default '';

-- Index for fast sorting (top 7 used in Header 3D Carousel)
create index if not exists projects_sort_idx
  on public.projects (sort_order asc, created_at desc);

-- Auto-update updated_at
create or replace function public.handle_projects_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.handle_projects_updated_at();

-- 2. Grants + Row Level Security (RLS) - Open access for passwordless /admin
grant usage on schema public to anon, authenticated;
grant all privileges on table public.projects to anon, authenticated;

alter table public.projects enable row level security;

drop policy if exists "Public can view projects" on public.projects;
drop policy if exists "Authenticated users can insert projects" on public.projects;
drop policy if exists "Authenticated users can update projects" on public.projects;
drop policy if exists "Authenticated users can delete projects" on public.projects;
drop policy if exists "Allow public read/write projects" on public.projects;

create policy "Allow public read/write projects"
  on public.projects for all
  to anon, authenticated
  using (true)
  with check (true);

-- 3. Storage bucket for uploading project images from Admin
insert into storage.buckets (id, name, public)
values ('project-media', 'project-media', true)
on conflict (id) do nothing;

drop policy if exists "Public can view project media" on storage.objects;
drop policy if exists "Authenticated users can upload project media" on storage.objects;
drop policy if exists "Authenticated users can update project media" on storage.objects;
drop policy if exists "Authenticated users can delete project media" on storage.objects;
drop policy if exists "Allow public media access" on storage.objects;

create policy "Allow public media access"
  on storage.objects for all
  to anon, authenticated
  using (bucket_id = 'project-media')
  with check (bucket_id = 'project-media');

-- 4. Project filter categories (editable from /admin)
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

grant all privileges on table public.services to anon, authenticated;

alter table public.services enable row level security;

drop policy if exists "Allow public read/write services" on public.services;
create policy "Allow public read/write services"
  on public.services for all
  to anon, authenticated
  using (true)
  with check (true);

insert into public.services (name, sort_order) values
  ('Frontend Engineering', 1),
  ('Full-Stack Web', 2),
  ('E-Commerce', 3),
  ('UI Motion', 4),
  ('Design Systems', 5)
on conflict (name) do nothing;

-- 5. Seed initial 6 projects (won't overwrite existing rows)
insert into public.projects (
  slug, title, service_1, service_2, cover_image, role, client, project_type, overview, gallery, sort_order
) values
(
  'ostro-coffee',
  'Ostro Coffee',
  'Frontend Engineering',
  'E-Commerce',
  '/images/ostro-coffee.webp',
  'Web Developer',
  'Ostro Coffee Co.',
  'Headless storefront',
  'Ostro is a seafront coffee roaster moving beyond local counter orders into nationwide subscriptions. I engineered a headless storefront with instant roast filtering, recurring bundle checkout, and fluid page transitions built for mobile speed.',
  '["/images/gallery-1.jpg","/images/gallery-2.jpg","/images/gallery-3.jpg","/images/gallery-4.jpg","/images/gallery-5.jpg","/images/gallery-6.jpg"]'::jsonb,
  1
),
(
  'ovenbird-bakery',
  'Ovenbird Bakery',
  'Frontend Engineering',
  'UI Motion',
  '/images/ovenbird-bakery.webp',
  'Web Developer',
  'Ovenbird Bakery',
  'Pre-order web app',
  'Ovenbird is a neighborhood patisserie whose morning lines outgrew paper order slips. I built a real-time daily menu and pickup-slot web app with live inventory sync and tactile scroll micro-interactions.',
  '["/images/gallery-1.jpg","/images/gallery-2.jpg","/images/gallery-3.jpg","/images/gallery-4.jpg","/images/gallery-5.jpg","/images/gallery-6.jpg"]'::jsonb,
  2
),
(
  'contrada',
  'Contrada',
  'Full-Stack Web',
  'UI Motion',
  '/images/contrada.webp',
  'Web Developer',
  'Contrada Vini',
  'Editorial campaign site',
  'Contrada is a family sparkling wine label bringing decades of cellar archives online. The web experience pairs smooth scroll choreography with a custom cellar-allocation portal for hospitality partners.',
  '["/images/gallery-1.jpg","/images/gallery-2.jpg","/images/gallery-3.jpg","/images/gallery-4.jpg","/images/gallery-5.jpg","/images/gallery-6.jpg"]'::jsonb,
  3
),
(
  'solene',
  'Solene',
  'Full-Stack Web',
  'Design Systems',
  '/images/solene.webp',
  'Web Developer',
  'Solene Beauty',
  'DTC web platform',
  'Solene spent a decade as a salon-only label before launching direct-to-consumer. I architected a modular component library and responsive storefront engineered for sub-second navigation and guided shade matching.',
  '["/images/gallery-1.jpg","/images/gallery-2.jpg","/images/gallery-3.jpg","/images/gallery-4.jpg","/images/gallery-5.jpg","/images/gallery-6.jpg"]'::jsonb,
  4
),
(
  'plump-soda',
  'Plump Soda',
  'UI Motion',
  'E-Commerce',
  '/images/plump-soda.webp',
  'Web Developer',
  'Plump Beverage Co.',
  'Product launch site',
  'Plump is a bold mango soda entering a crowded beverage market. I developed an interactive launch site with playful 3D flavor switching, store-locator mapping, and high-conversion cart flows.',
  '["/images/gallery-1.jpg","/images/gallery-2.jpg","/images/gallery-3.jpg","/images/gallery-4.jpg","/images/gallery-5.jpg","/images/gallery-6.jpg"]'::jsonb,
  5
),
(
  'dusk-chocolate',
  'Dusk Chocolate',
  'Frontend Engineering',
  'Design Systems',
  '/images/dusk-chocolate.webp',
  'Web Developer',
  'Dusk Chocolate Makers',
  'Subscription web app',
  'Dusk crafts small-batch chocolate designed as an evening ritual rather than an impulse gift. I built their custom tasting-box configurator and accessible design system from prototype to production.',
  '["/images/gallery-1.jpg","/images/gallery-2.jpg","/images/gallery-3.jpg","/images/gallery-4.jpg","/images/gallery-5.jpg","/images/gallery-6.jpg"]'::jsonb,
  6
)
on conflict (slug) do nothing;
