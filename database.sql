-- 1. Tabel Users
CREATE TABLE users (
  id_user SERIAL PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'penerima' CHECK (role IN ('donatur', 'penerima', 'admin')),
  telepon VARCHAR(20),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel Kategori
CREATE TABLE kategori (
  id_kategori SERIAL PRIMARY KEY,
  nama_kategori VARCHAR(50) NOT NULL UNIQUE
);

-- 3. Tabel Makanan
CREATE TABLE makanan (
  id_makanan SERIAL PRIMARY KEY,
  id_donatur INT NOT NULL REFERENCES users(id_user) ON DELETE RESTRICT ON UPDATE CASCADE,
  id_kategori INT NOT NULL REFERENCES kategori(id_kategori) ON DELETE RESTRICT ON UPDATE CASCADE,
  nama VARCHAR(120) NOT NULL,
  deskripsi TEXT,
  lokasi VARCHAR(150) NOT NULL,
  foto TEXT,
  porsi_total INT NOT NULL CHECK (porsi_total > 0),
  porsi_tersedia INT NOT NULL CHECK (porsi_tersedia >= 0 AND porsi_tersedia <= porsi_total),
  batas_ambil TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tabel Klaim
CREATE TABLE klaim (
  id_klaim SERIAL PRIMARY KEY,
  id_makanan INT NOT NULL REFERENCES makanan(id_makanan) ON DELETE RESTRICT ON UPDATE CASCADE,
  id_penerima INT NOT NULL REFERENCES users(id_user) ON DELETE RESTRICT ON UPDATE CASCADE,
  jumlah_porsi INT NOT NULL CHECK (jumlah_porsi > 0),
  kode_klaim CHAR(8) NOT NULL UNIQUE,
  status VARCHAR(20) NOT NULL DEFAULT 'menunggu' CHECK (status IN ('menunggu', 'diambil', 'batal', 'kadaluarsa')),
  tanggal_klaim TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tabel Konfirmasi Pengambilan
CREATE TABLE konfirmasi_pengambilan (
  id_konfirmasi SERIAL PRIMARY KEY,
  id_klaim INT NOT NULL UNIQUE REFERENCES klaim(id_klaim) ON DELETE RESTRICT ON UPDATE CASCADE,
  dikonfirmasi_oleh INT NOT NULL REFERENCES users(id_user) ON DELETE RESTRICT ON UPDATE CASCADE,
  waktu_konfirmasi TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Fungsi RPC Atomik: Klaim Makanan
CREATE OR REPLACE FUNCTION proses_klaim(p_id_makanan INT, p_id_penerima INT, p_jumlah INT, p_kode CHAR(8))
RETURNS VOID AS $$
DECLARE
  v_tersedia INT;
  v_batas TIMESTAMPTZ;
BEGIN
  SELECT porsi_tersedia, batas_ambil INTO v_tersedia, v_batas
  FROM makanan WHERE id_makanan = p_id_makanan FOR UPDATE;

  IF NOT FOUND OR v_batas <= NOW() THEN
    RAISE EXCEPTION 'Makanan tidak tersedia / batas waktu lewat.';
  END IF;
  IF p_jumlah > v_tersedia THEN
    RAISE EXCEPTION 'Jumlah melebihi stok tersedia (% porsi).', v_tersedia;
  END IF;

  UPDATE makanan SET porsi_tersedia = porsi_tersedia - p_jumlah WHERE id_makanan = p_id_makanan;
  INSERT INTO klaim(id_makanan, id_penerima, jumlah_porsi, kode_klaim)
  VALUES (p_id_makanan, p_id_penerima, p_jumlah, p_kode);
END;
$$ LANGUAGE plpgsql;

-- 7. Fungsi RPC Atomik: Batalkan Klaim
CREATE OR REPLACE FUNCTION batal_klaim(p_id_klaim INT, p_id_penerima INT)
RETURNS VOID AS $$
DECLARE
  v_id_makanan INT;
  v_jumlah INT;
BEGIN
  SELECT id_makanan, jumlah_porsi INTO v_id_makanan, v_jumlah
  FROM klaim WHERE id_klaim = p_id_klaim AND id_penerima = p_id_penerima AND status = 'menunggu' FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Klaim tidak bisa dibatalkan.';
  END IF;

  UPDATE klaim SET status = 'batal' WHERE id_klaim = p_id_klaim;
  UPDATE makanan SET porsi_tersedia = porsi_tersedia + v_jumlah WHERE id_makanan = v_id_makanan;
END;
$$ LANGUAGE plpgsql;

-- 8. Fungsi RPC: Auto-Expire Klaim Lewat Batas Waktu
CREATE OR REPLACE FUNCTION expire_claims()
RETURNS VOID AS $$
BEGIN
  WITH expired AS (
    UPDATE klaim k
    SET status = 'kadaluarsa'
    FROM makanan m
    WHERE k.id_makanan = m.id_makanan
      AND k.status = 'menunggu'
      AND m.batas_ambil < NOW()
    RETURNING k.id_makanan, k.jumlah_porsi
  ),
  grouped AS (
    SELECT id_makanan, SUM(jumlah_porsi) AS total_kembali
    FROM expired GROUP BY id_makanan
  )
  UPDATE makanan m
  SET porsi_tersedia = m.porsi_tersedia + g.total_kembali
  FROM grouped g
  WHERE m.id_makanan = g.id_makanan;
END;
$$ LANGUAGE plpgsql;

-- Seed Kategori Awal
INSERT INTO kategori(nama_kategori) VALUES
('Makanan Berat'), ('Roti & Kue'), ('Minuman'), ('Buah & Sayur'), ('Lainnya');
