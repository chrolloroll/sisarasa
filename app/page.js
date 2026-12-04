import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { getSession, getFlash } from '@/lib/session';
import FlashAlert from '@/components/FlashAlert';

export const instant = false;

function formatWaktu(dateStr) {
  const d = new Date(dateStr);
  const jam = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' }).replace('.', ':');
  const tgl = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', timeZone: 'Asia/Jakarta' });
  return `${jam}, ${tgl}`;
}

export default async function HomePage({ searchParams }) {
  await supabase.rpc('expire_claims');
  const params = await searchParams;
  const q = (params?.q || '').trim();
  const k = parseInt(params?.k || '0', 10);
  const l = (params?.l || '').trim();

  const user = await getSession();
  const flash = await getFlash();
  const nowIso = new Date().toISOString();

  const [{ data: activeFoods }, { data: diambilClaims }, { count: mitraCount }, { data: katList }] = await Promise.all([
    supabase.from('makanan').select('porsi_tersedia').gt('batas_ambil', nowIso),
    supabase.from('klaim').select('jumlah_porsi').eq('status', 'diambil'),
    supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'donatur'),
    supabase.from('kategori').select('*').order('nama_kategori'),
  ]);

  const totalMakanan = activeFoods?.filter(f => f.porsi_tersedia > 0).length || 0;
  const tersedia = activeFoods?.reduce((acc, f) => acc + f.porsi_tersedia, 0) || 0;
  const tersalur = diambilClaims?.reduce((acc, c) => acc + c.jumlah_porsi, 0) || 0;

  let query = supabase
    .from('makanan')
    .select('*, kategori(nama_kategori), users(nama)')
    .gt('porsi_tersedia', 0)
    .gt('batas_ambil', nowIso)
    .ilike('nama', `%${q}%`)
    .ilike('lokasi', `%${l}%`)
    .order('batas_ambil', { ascending: true });

  if (k) query = query.eq('id_kategori', k);
  const { data: rows } = await query;

  const catThemes = {
    'Makanan Berat': ['cat-theme-berat', 'bi-egg-fried'],
    'Roti & Kue': ['cat-theme-roti', 'bi-cake2'],
    'Minuman': ['cat-theme-minuman', 'bi-cup-straw'],
    'Buah & Sayur': ['cat-theme-sayur', 'bi-flower2'],
  };

  return (
    <div className="container py-4 pb-5">
      <FlashAlert flash={flash} />

      <div className="hero-banner mb-4">
        <div className="row align-items-center">
          <div className="col-lg-8">
            <div className="hero-badge mb-3">
              <i className="bi bi-recycle"></i> Zero Food Waste Komunitas Kampus
            </div>
            <h1 className="fw-bold display-6 mb-2" style={{ letterSpacing: '-0.02em' }}>
              Selamatkan Makanan Berlebih, <span style={{ color: '#FDE68A' }}>Bagikan Kehangatan.</span>
            </h1>
            <p className="mb-0 text-white-50" style={{ maxWidth: '620px' }}>
              Salurkan dan temukan makanan layak konsumsi di sekitar kampus, kos, warung makan, katering, dan acara mahasiswa sebelum melewati batas waktu konsumsi.
            </p>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <div className="stat-icon bg-success-subtle text-success"><i className="bi bi-basket2-fill"></i></div>
            <div>
              <div className="fs-4 fw-bold lh-1">{totalMakanan}</div>
              <div className="small text-muted mt-1">Makanan Tersedia</div>
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#D1FAE5', color: '#047857' }}><i className="bi bi-box2-heart-fill"></i></div>
            <div>
              <div className="fs-4 fw-bold lh-1">{tersedia}</div>
              <div className="small text-muted mt-1">Total Porsi Tersedia</div>
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <div className="stat-icon bg-warning-subtle text-warning"><i className="bi bi-check-circle-fill"></i></div>
            <div>
              <div className="fs-4 fw-bold lh-1">{tersalur}</div>
              <div className="small text-muted mt-1">Porsi Tersalurkan</div>
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <div className="stat-icon bg-primary-subtle text-primary"><i className="bi bi-shop"></i></div>
            <div>
              <div className="fs-4 fw-bold lh-1">{mitraCount || 0}</div>
              <div className="small text-muted mt-1">Mitra Donatur</div>
            </div>
          </div>
        </div>
      </div>

      <form method="get" className="search-bar-wrapper mb-4">
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-4">
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0 text-muted"><i className="bi bi-search"></i></span>
              <input className="form-control form-control-sr border-start-0" name="q" defaultValue={q} placeholder="Cari nama makanan..." />
            </div>
          </div>
          <div className="col-6 col-md-3">
            <select className="form-select form-select-sr" name="k" defaultValue={k}>
              <option value="0">Semua kategori</option>
              {(katList || []).map(c => (
                <option key={c.id_kategori} value={c.id_kategori}>{c.nama_kategori}</option>
              ))}
            </select>
          </div>
          <div className="col-6 col-md-3">
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0 text-muted"><i className="bi bi-geo-alt"></i></span>
              <input className="form-control form-control-sr border-start-0" name="l" defaultValue={l} placeholder="Lokasi kampus / kos..." />
            </div>
          </div>
          <div className="col-12 col-md-2 d-flex gap-2">
            <button className="btn btn-sr-primary w-100"><i className="bi bi-funnel me-1"></i>Cari</button>
            {(q !== '' || k > 0 || l !== '') && (
              <Link href="/" className="btn btn-light border rounded-3" title="Reset Filter"><i className="bi bi-x-lg"></i></Link>
            )}
          </div>
        </div>
      </form>

      <div className="row g-4">
        {(rows || []).map(m => {
          const tot = Math.max(1, m.porsi_total);
          const rem = m.porsi_tersedia;
          const pct = Math.min(100, Math.round((rem / tot) * 100));
          const namaKategori = m.kategori?.nama_kategori || 'Lainnya';
          const namaDonatur = m.users?.nama || 'Donatur';
          const theme = catThemes[namaKategori] || ['cat-theme-default', 'bi-bag-heart'];

          return (
            <div className="col-12 col-md-6 col-lg-4" key={m.id_makanan}>
              <div className="card-sr card-food h-100 d-flex flex-column">
                <div className="food-img-wrapper">
                  {m.foto ? (
                    <img src={m.foto} alt={m.nama} />
                  ) : (
                    <div className={`food-placeholder ${theme[0]}`}>
                      <i className={`bi ${theme[1]} fs-1 mb-1`}></i>
                      <span className="small fw-bold">{namaKategori}</span>
                    </div>
                  )}
                  <span className="badge-category">{namaKategori}</span>
                </div>

                <div className="p-3 p-md-4 d-flex flex-column flex-grow-1">
                  <h5 className="fw-bold mb-1 text-truncate" title={m.nama}>{m.nama}</h5>
                  <p className="text-muted small mb-3" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {m.deskripsi || 'Makanan layak konsumsi siap diambil di lokasi.'}
                  </p>

                  <div className="small text-muted mb-1 d-flex align-items-center gap-2">
                    <i className="bi bi-shop text-success"></i>
                    <span className="fw-semibold text-dark">{namaDonatur}</span>
                  </div>
                  <div className="small text-muted mb-3 d-flex align-items-center gap-2">
                    <i className="bi bi-geo-alt-fill text-danger"></i>
                    <span>{m.lokasi}</span>
                  </div>

                  <div className="mb-3">
                    <span className="badge-deadline">
                      <i className="bi bi-clock-history"></i> Ambil sebelum {formatWaktu(m.batas_ambil)}
                    </span>
                  </div>

                  <div className="mt-auto pt-3 border-top">
                    <div className="d-flex justify-content-between small mb-1">
                      <span className="text-muted fw-medium">Sisa Stok</span>
                      <span className="fw-bold text-success">{rem} / {tot} porsi</span>
                    </div>
                    <div className="progress-sr mb-3">
                      <div className="progress-bar" style={{ width: `${pct}%` }}></div>
                    </div>

                    {user && user.role === 'penerima' ? (
                      <form method="post" action="/api/claim" className="d-flex gap-2">
                        <input type="hidden" name="id" value={m.id_makanan} />
                        <input className="form-control form-control-sr text-center fw-bold" style={{ width: '80px' }} type="number" name="jumlah" min="1" max={m.porsi_tersedia} defaultValue="1" required />
                        <button className="btn btn-sr-primary flex-grow-1"><i className="bi bi-bag-plus me-1"></i>Klaim Sekarang</button>
                      </form>
                    ) : !user ? (
                      <Link href="/auth" className="btn btn-outline-success w-100 rounded-3 fw-semibold">Login sebagai Penerima</Link>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {(!rows || rows.length === 0) && (
          <div className="col-12">
            <div className="card-sr p-5 text-center">
              <i className="bi bi-emoji-smile fs-1 text-muted mb-2 d-block"></i>
              <h5 className="fw-bold">Tidak ada makanan tersedia saat ini</h5>
              <p className="text-muted small mb-0">Coba ubah filter pencarian atau cek kembali beberapa saat lagi.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}