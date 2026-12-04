import Link from 'next/link';
import { getFlash } from '@/lib/session';
import FlashAlert from '@/components/FlashAlert';

export const instant = false;

export default async function AuthPage({ searchParams }) {
  const params = await searchParams;
  const mode = params?.m === 'register' ? 'register' : 'login';
  const flash = await getFlash();

  return (
    <>
      {flash && (
        <div className="container pt-3">
          <FlashAlert flash={flash} />
        </div>
      )}
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-9">
            <div className="card-sr overflow-hidden">
              <div className="row g-0">
                <div className="col-md-5 p-4 p-lg-5 text-white d-flex flex-column justify-content-between" style={{ background: 'linear-gradient(155deg, #10B981 0%, #047857 100%)' }}>
                  <div>
                    <div className="fw-bold fs-4 d-inline-flex align-items-center gap-2 mb-4">
                      <i className="bi bi-flower1"></i> SisaRasa
                    </div>
                    <h3 className="fw-bold mb-3">Kurangi Limbah Pangan Mulai dari Sekitar Kampus.</h3>
                    <p className="small opacity-75">
                      Jembatani penyaluran makanan berlebih dari warung makan, katering, kos, dan acara mahasiswa agar tidak terbuang sia-sia.
                    </p>
                  </div>
                  <div className="small opacity-75 pt-4 border-top border-white border-opacity-25">
                    <i className="bi bi-shield-check me-1"></i> Gratis untuk komunitas kampus & mitra lokal.
                  </div>
                </div>

                <div className="col-md-7 p-4 p-lg-5 bg-white">
                  <ul className="nav nav-pills nav-fill bg-light p-1 rounded-3 mb-4">
                    <li className="nav-item">
                      <Link className={`nav-link ${mode === 'login' ? 'active' : ''} rounded-3`} href="/auth">Masuk</Link>
                    </li>
                    <li className="nav-item">
                      <Link className={`nav-link ${mode === 'register' ? 'active' : ''} rounded-3`} href="/auth?m=register">Daftar Akun</Link>
                    </li>
                  </ul>

                  <h4 className="fw-bold mb-1">{mode === 'login' ? 'Selamat Datang Kembali' : 'Buat Akun SisaRasa'}</h4>
                  <p className="text-muted small mb-4">
                    {mode === 'login' ? 'Masuk untuk mulai berbagi atau mengklaim makanan.' : 'Pilih peranmu dan bergabung dengan komunitas SisaRasa.'}
                  </p>

                  <form method="post" action="/api/auth">
                    <input type="hidden" name="mode" value={mode} />
                    {mode === 'register' && (
                      <>
                        <div className="mb-3">
                          <label className="form-label small fw-semibold">Daftar Sebagai</label>
                          <div className="row g-2">
                            <div className="col-6">
                              <input type="radio" className="btn-check" name="role" id="rolePenerima" value="penerima" defaultChecked />
                              <label className="btn btn-outline-success w-100 text-start p-2 rounded-3" htmlFor="rolePenerima">
                                <div className="fw-bold small"><i className="bi bi-mortarboard me-1"></i>Penerima</div>
                                <div style={{ fontSize: '0.72rem' }} className="text-muted">Mahasiswa / Anak Kos</div>
                              </label>
                            </div>
                            <div className="col-6">
                              <input type="radio" className="btn-check" name="role" id="roleDonatur" value="donatur" />
                              <label className="btn btn-outline-success w-100 text-start p-2 rounded-3" htmlFor="roleDonatur">
                                <div className="fw-bold small"><i className="bi bi-shop me-1"></i>Donatur</div>
                                <div style={{ fontSize: '0.72rem' }} className="text-muted">Warung / Katering / Acara</div>
                              </label>
                            </div>
                          </div>
                        </div>
                        <div className="mb-3">
                          <label className="form-label small fw-semibold">Nama Lengkap / Nama Usaha</label>
                          <input className="form-control form-control-sr" name="nama" placeholder="Contoh: Budi / Warung Bu Sari" required />
                        </div>
                        <div className="mb-3">
                          <label className="form-label small fw-semibold">Nomor Telepon / WhatsApp</label>
                          <input className="form-control form-control-sr" name="telepon" placeholder="0812xxxxxxxx" />
                        </div>
                      </>
                    )}

                    <div className="mb-3">
                      <label className="form-label small fw-semibold">Email</label>
                      <input className="form-control form-control-sr" type="email" name="email" placeholder="nama@email.com" required />
                    </div>
                    <div className="mb-4">
                      <label className="form-label small fw-semibold">Password</label>
                      <input className="form-control form-control-sr" type="password" name="password" placeholder="Minimal 6 karakter" required />
                    </div>

                    <button className="btn btn-sr-primary w-100 py-2">{mode === 'login' ? 'Masuk' : 'Daftar Sekarang'}</button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}