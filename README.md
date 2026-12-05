# Azzam Daniswara — Web Developer Portfolio

Portfolio web developer dengan animasi interaktif (3D Image Ring, magnetic project card, preloader, smooth scroll Lenis, custom cursor), terintegrasi dengan **Supabase** (Database + Auth + Storage), halaman **Admin (`/admin`)**, dan siap deploy ke **Vercel**.

## Fitur Utama
- **Header 3D Carousel (Top 7)**: Otomatis mengambil **7 project teratas** (berdasarkan `sort_order ASC, created_at DESC`) dari Supabase.
- **Admin Dashboard (`/admin`)**:
  - Login aman menggunakan **Supabase Auth** (Email + Password).
  - Tambah, edit, hapus project, dan atur urutan prioritas (`↑` / `↓`) untuk menentukan 7 project yang tampil di carousel header.
  - Upload cover image dan gallery images langsung ke Supabase Storage (`project-media`) atau gunakan URL.
- **Fallback Otomatis**: Jika `.env` Supabase belum diisi, website tetap berjalan normal dengan data bawaan.

## Setup Supabase
1. Buat project baru di [Supabase](https://supabase.com/).
2. Buka **SQL Editor**, salin dan jalankan seluruh isi file [`supabase/schema.sql`](./supabase/schema.sql) (membuat tabel `projects`, RLS policies, bucket `project-media`, dan 6 data awal).
3. Buka **Authentication → Users → Add user** untuk membuat akun login Admin Anda.
4. Salin **Project URL** dan **Anon Public Key** dari **Project Settings → API**.

## Setup Lokal
1. Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
2. Isi `.env` dengan kredensial Supabase Anda:
   ```env
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
3. Jalankan dev server:
   ```bash
   npm install
   npm run dev
   ```

## Deploy ke Vercel
1. Hubungkan repository GitHub ke [Vercel](https://vercel.com/).
2. Tambahkan Environment Variables di Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. File `vercel.json` sudah disertakan agar routing SPA (`/projects`, `/projects/:slug`, `/admin`) berjalan mulus saat di-refresh.
4. Deploy!
