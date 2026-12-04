import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { getSession, getFlash } from '@/lib/session';
import FlashAlert from '@/components/FlashAlert';

export const instant = false;

export default async function MyClaimsPage() {
  const user = await getSession();
  if (!user) redirect('/auth');
  if (user.role !== 'penerima') redirect('/');

  await supabase.rpc('expire_claims');
  const flash = await getFlash();

  const { data: rows } = await supabase
    .from('klaim')
    .select('*, makanan(nama, lokasi, batas_ambil, users(nama)), konfirmasi_pengambilan(waktu_konfirmasi)')
    .eq('id_penerima', user.id)
    .order('tanggal_klaim', { ascending: false });

  const all = rows || [];
  const aktif = all.filter(r => r.status === 'menunggu');
  const riwayat = all.filter(r => r.status !== 'menunggu');
  const cls = { menunggu: 'warning', diambil: 'success', batal: 'secondary', kadaluarsa: 'danger' };

  return (
    <div className="container py-4 pb-5">
      <FlashAlert flash={flash} />

      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h3 className="fw-bold mb-1">Klaim & Riwayat Penyaluran</h3>
          <p className="text-muted small mb-0">Tunjukkan kode pengambilan kepada donatur saat menjemput makanan di lokasi.</p>
        </div>
        <Link href="/" className="btn btn-sr-primary"><i className="bi bi-plus-circle me-1"></i>Cari Makanan Lain</Link>
      </div>

      <ul className="nav nav-pills gap-2 mb-4">
        <li className="nav-item">
          <button className="nav-link active rounded-pill px-4" data-bs-toggle="pill" data-bs-target="#tab-aktif" type="button">
            Klaim Aktif <span className="badge bg-white text-success ms-1">{aktif.length}</span>
          </button>
        </li>
        <li className="nav-item">
          <button className="nav-link rounded-pill px-4" data-bs-toggle="pill" data-bs-target="#tab-riwayat" type="button">
            Riwayat Penyaluran <span className="badge bg-secondary-subtle text-dark ms-1">{riwayat.length}</span>
          </button>
        </li>
      </ul>

      <div className="tab-content">
        <div className="tab-pane fade show active" id="tab-aktif">
          {aktif.length === 0 ? (
            <div className="card-sr p-5 text-center">
              <i className="bi bi-bag-dash fs-1 text-muted mb-2 d-block"></i>
              <h6 className="fw-bold">Belum ada klaim aktif</h6>
              <p className="text-muted small mb-3">Jelajahi makanan berlebih di sekitar kampusmu sekarang.</p>
              <Link href="/" className="btn btn-sr-primary">Jelajahi Makanan</Link>
            </div>
          ) : (
            <div className="row g-3">
              {aktif.map(r => (
                <div className="col-md-6" key={r.id_klaim}>
                  <div className="card-sr p-4 border-start border-4 border-warning h-100 d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="badge bg-warning-subtle text-warning-emphasis px-3 py-1 rounded-pill fw-semibold">
                        <i className="bi bi-hourglass-split me-1"></i>Menunggu Diambil
                      </span>
                      <span className="small text-muted">Jumlah: <strong>{r.jumlah_porsi} porsi</strong></span>
                    </div>

                    <h5 className="fw-bold mt-2 mb-1">{r.makanan?.nama}</h5>
                    <div className="small text-muted mb-1"><i className="bi bi-shop text-success me-1"></i>Donatur: <strong>{r.makanan?.users?.nama}</strong></div>
                    <div className="small text-muted mb-3"><i className="bi bi-geo-alt-fill text-danger me-1"></i>{r.makanan?.lokasi}</div>

                    <div className="bg-light border rounded-3 p-3 text-center mb-3">
                      <div className="small text-muted text-uppercase fw-semibold" style={{ letterSpacing: '0.05em' }}>Kode Pengambilan</div>
                      <div className="fs-3 fw-bold text-success font-monospace">{r.kode_klaim}</div>
                      <div className="small text-muted">Tunjukkan kode ini kepada donatur</div>
                    </div>

                    <div className="mb-3">
                      <span className="badge-deadline"><i className="bi bi-clock"></i> Ambil sebelum {new Date(r.makanan?.batas_ambil).toLocaleString('id-ID')}</span>
                    </div>

                    <form method="post" action="/api/my" className="mt-auto">
                      <input type="hidden" name="id" value={r.id_klaim} />
                      <button className="btn btn-outline-danger w-100 rounded-3">Batalkan Klaim</button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="tab-pane fade" id="tab-riwayat">
          <div className="card-sr overflow-hidden">
            <div className="table-responsive">
              <table className="table table-sr mb-0">
                <thead>
                  <tr><th>Makanan</th><th>Lokasi & Donatur</th><th>Porsi</th><th>Kode</th><th>Batas Ambil</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {riwayat.length === 0 ? (
                    <tr><td colSpan="6" className="text-center text-muted py-4 small">Belum ada riwayat penyaluran.</td></tr>
                  ) : riwayat.map(r => (
                    <tr key={r.id_klaim}>
                      <td className="fw-bold">{r.makanan?.nama}</td>
                      <td className="small text-muted">{r.makanan?.users?.nama} — {r.makanan?.lokasi}</td>
                      <td>{r.jumlah_porsi} porsi</td>
                      <td><code className="fw-bold text-dark">{r.kode_klaim}</code></td>
                      <td className="small">{new Date(r.makanan?.batas_ambil).toLocaleString('id-ID')}</td>
                      <td>
                        <span className={`badge bg-${cls[r.status]}-subtle text-${cls[r.status]} rounded-pill px-3 text-capitalize`}>{r.status}</span>
                        {r.konfirmasi_pengambilan?.waktu_konfirmasi && (
                          <><br /><small className="text-muted">{new Date(r.konfirmasi_pengambilan.waktu_konfirmasi).toLocaleString('id-ID')}</small></>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}