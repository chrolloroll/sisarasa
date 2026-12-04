-- 1. Drop existing tables for a clean reset (optional: omit these 3 lines to keep existing data)
DROP TABLE IF EXISTS public.claims CASCADE;
DROP TABLE IF EXISTS public.foods CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;

-- 2. Users Table (Admin, Donors, Recipients)
CREATE TABLE public.users (
  id_user SERIAL PRIMARY KEY,
  nama VARCHAR(150) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'donatur', 'penerima')),
  telepon VARCHAR(30),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Foods Table (Food Listings Posted by Donors)
CREATE TABLE public.foods (
  id_food SERIAL PRIMARY KEY,
  id_donatur INTEGER NOT NULL REFERENCES public.users(id_user) ON DELETE CASCADE,
  nama_makanan VARCHAR(150) NOT NULL,
  kategori VARCHAR(50) NOT NULL,
  deskripsi TEXT,
  porsi_total INTEGER NOT NULL CHECK (porsi_total > 0),
  porsi_tersedia INTEGER NOT NULL CHECK (porsi_tersedia >= 0),
  lokasi VARCHAR(255) NOT NULL,
  batas_waktu TIMESTAMPTZ NOT NULL,
  foto_url TEXT,
  status VARCHAR(20) DEFAULT 'tersedia' CHECK (status IN ('tersedia', 'habis', 'kadaluarsa')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Claims Table (Food Reservations Made by Recipients)
CREATE TABLE public.claims (
  id_claim SERIAL PRIMARY KEY,
  id_food INTEGER NOT NULL REFERENCES public.foods(id_food) ON DELETE CASCADE,
  id_penerima INTEGER NOT NULL REFERENCES public.users(id_user) ON DELETE CASCADE,
  jumlah_porsi INTEGER NOT NULL DEFAULT 1 CHECK (jumlah_porsi > 0),
  kode_klaim VARCHAR(12) UNIQUE NOT NULL,
  status VARCHAR(20) DEFAULT 'menunggu' CHECK (status IN ('menunggu', 'diambil', 'batal')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Grant Full Privileges to Supabase API Roles (prevents "permission denied" errors)
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, anon, authenticated, service_role;
