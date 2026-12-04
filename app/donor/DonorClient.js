'use client';
import { useState } from 'react';
import Link from 'next/link';

function toLocalInput(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}

export default function DonorClient({ kat, list, riw, edit, stats }) {
  const [nama, setNama] = useState(edit?.nama || '');
  const [idKategori, setIdKategori] = useState(edit?.id_kategori || '');
  const [aiInfo, setAiInfo] = useState(null);
  const [preview, setPreview] = useState(edit?.foto || '');

  async function handleSaran() {
    const res = await fetch('/api/ai?nama=' + encodeURIComponent(nama));
    const data = await res.json();
    if (!data.id_kategori) {
      setAiInfo({ found: false });
    } else {
      setAiInfo({ found: true, id: data.id_kategori, nama: data.nama_kategori, confirmed: false });
    }
  }

  return (
    <>
      <h3 className="fw-bold mb-1">Dashboard Donatur</h3>
      <p className="text-muted small mb-4">Kelola stok makanan berlebih dan konfirmasi kode pengambilan penerima.</p>

      <div className="row g-3 mb-4">
        <div className="col-4">
          <div className="stat-card">
            <div className="stat-icon bg-success-subtle text-success"><i className="bi bi-bowl-hot"></i></div>
            <div><div className="fs-4 fw-bold">{stats.makanan}</div><div className="small text-muted">Post Makanan</div></div>
          </div>
        </div>
        <div className="col-4">
          <div className="stat-card">
            <div className="stat-icon bg-primary-subtle text-primary"><i className="bi bi-box2-heart"></i></div>
            <div><div className="fs-4 fw-bold">{stats.porsi_didonasikan}</div><div className="small text-muted">Porsi Didonasikan</div></div>
          </div>
        </div>
        <div className="col-4">
          <div className="stat-card">
            <div className="stat-icon bg-warning-subtle text-warning"><i className="bi bi-check2-circle"></i></div>
            <div><div className="fs-4 fw-bold">{stats.porsi_tersalur}</div><div className="small text-muted">Porsi Tersalur</div></div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card-sr p-4 mb-4">
            <h5 className="fw-bold mb-1">
              <i className="bi bi-plus-circle-fill text-success me-2"></i>{edit ? 'Edit' : 'Tambah'} Makanan
            </h5>
            <p className="text-muted small mb-3">Lengkapi detail makanan layak konsumsi yang siap disalurkan.</p>

            <form method="post" action="/api/donor" encType="multipart/form-data">
              <input type="hidden" name="act" value="simpan" />
              <input type="hidden" name="id" value={edit?.id_makanan || 0} />

              <div className="mb-3">
                <label className="form-label small fw-semibold">Nama Makanan</label>
                <input className="form-control form-control-sr" name="nama" placeholder="Contoh: Nasi Kotak Ayam Bakar" value={nama} onChange={e => setNama(e.target.value)} required />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Kategori (Bisa pakai Saran AI)</label>
                <div className="input-group">
                  <select className="form-select form-select-sr" name="id_kategori" value={idKategori} onChange={e => setIdKategori(e.target.value)} required>
                    <option value="">-- Pilih Kategori --</option>
                    {kat.map(c => (
                      <option key={c.id_kategori} value={c.id_kategori}>{c.nama_kategori}</option>
                    ))}
                  </select>
                  <button type="button" className="btn btn-outline-success" onClick={handleSaran}>
                    <i className="bi bi-stars me-1"></i>Saran AI
                  </button>
                </div>
                {aiInfo && (
                  <div className="small mt-1 text-muted">
                    {!aiInfo.found ? (
                      'AI tidak menemukan saran, pilih manual.'
                    ) : aiInfo.confirmed ? (
                      `✔ Kategori dikonfirmasi: ${aiInfo.nama}`
                    ) : (
                      <>
                        Saran AI: <b>{aiInfo.nama}</b>{' '}
                        <button
                          type="button"
                          className="btn btn-sm btn-success py-0 ms-1"
                          onClick={() => {
                            setIdKategori(String(aiInfo.id));
                            setAiInfo({ ...aiInfo, confirmed: true });
                          }}
                        >
                          Konfirmasi & pakai
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label small fw-semibold">Jumlah Porsi</label>
                  <input className="form-control form-control-sr" type="number" min="1" name="porsi" placeholder="10" defaultValue={edit?.porsi_total || ''} required />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">Batas Pengambilan</label>
                  <input className="form-control form-control-sr" type="datetime-local" name="batas" defaultValue={toLocalInput(edit?.batas_ambil)} required />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Lokasi Pickup</label>
                <input className="form-control form-control-sr" name="lokasi" placeholder="Contoh: Kantin Teknik / Kos Melati" defaultValue={edit?.lokasi || ''} required />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Deskripsi Singkat</label>
                <textarea className="form-control form-control-sr" rows="2" name="deskripsi" placeholder="Catatan kemasan, kehalalan, dll." defaultValue={edit?.deskripsi || ''}></textarea>
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold">Foto Makanan (JPG/PNG/WEBP, maks 2MB)</label>
                <input
                  className="form-control form-control-sr"
                  type="file"
                  name="foto"
                  accept="image/*"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) setPreview(URL.createObjectURL(file));
                  }}
                />
                {preview && (
                  <img src={preview} alt="Preview" className="img-fluid rounded-3 mt-2" style={{ maxHeight: '150px', objectFit: 'cover' }} />
                )}
              </div>

              <div className="d-flex gap-2">
                <button className="btn btn-sr-primary flex-grow-1 py-2"><i className="bi bi-check2-circle me-1"></i>Simpan Makanan</button>
                {edit && <Link className="btn btn-light border rounded-3 py-2" href="/donor">Batal</Link>}
              </div>
            </form>
          </div>

          <div className="card-sr p-4 border-start border-4 border-success">
            <h5 className="fw-bold mb-1"><i className="bi bi-qr-code-scan text-success me-2"></i>Konfirmasi Pengambilan</h5>
            <p className="text-muted small mb-3">Masukkan 8 digit kode klaim dari penerima saat makanan diserahkan.</p>
            <form method="post" action="/api/donor" className="d-flex gap-2">
              <input type="hidden" name="act" value="konfirmasi" />
              <input className="form-control form-control-sr font-monospace text-uppercase fw-bold" name="kode" maxLength="8" placeholder="KODE 8 DIGIT" required />
              <button className="btn btn-sr-primary px-4">Konfirmasi</button>
            </form>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card-sr p-4 mb-4">
            <h5 className="fw-bold mb-3"><i className="bi bi-box-seam text-success me-2"></i>Stok Makanan Aktif</h5>
            <div className="table-responsive">
              <table className="table table-sr mb-0">
                <thead><tr><th>Makanan</th><th>Lokasi</th><th>Sisa Stok</th><th>Batas</th><th>Aksi</th></tr></thead>
                <tbody>
                  {list.length === 0 ? (
                    <tr><td colSpan="5" className="text-center text-muted py-4 small">Belum ada makanan yang didonasikan.</td></tr>
                  ) : list.map(r => (
                    <tr key={r.id_makanan}>
                      <td>
                        <div className="fw-bold">{r.nama}</div>
                        <span className="badge bg-success-subtle text-success rounded-pill">{r.kategori?.nama_kategori}</span>
                      </td>
                      <td className="small text-muted">{r.lokasi}</td>
                      <td className="fw-bold text-success">{r.porsi_tersedia} / {r.porsi_total}</td>
                      <td className="small">{new Date(r.batas_ambil).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
                      <td className="text-nowrap">
                        <Link className="btn btn-sm btn-outline-primary rounded-3 me-1" href={`/donor?edit=${r.id_makanan}`} title="Edit"><i className="bi bi-pencil"></i></Link>
                        {r.porsi_tersedia > 0 && (
                          <form method="post" action="/api/donor" className="d-inline me-1" onSubmit={e => !confirm('Tandai stok makanan ini habis?') && e.preventDefault()}>
                            <input type="hidden" name="act" value="habis" />
                            <input type="hidden" name="id" value={r.id_makanan} />
                            <button className="btn btn-sm btn-outline-warning rounded-3" title="Tandai Habis">Habis</button>
                          </form>
                        )}
                        <form method="post" action="/api/donor" className="d-inline" onSubmit={e => !confirm('Hapus makanan ini?') && e.preventDefault()}>
                          <input type="hidden" name="act" value="hapus" />
                          <input type="hidden" name="id" value={r.id_makanan} />
                          <button className="btn btn-sm btn-outline-danger rounded-3" title="Hapus"><i className="bi bi-trash"></i></button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <h5 className="fw-bold mb-3"><i className="bi bi-clock-history text-warning me-2"></i>Klaim Masuk & Riwayat Donasi</h5>
          {riw.length === 0 ? (
            <div className="text-center text-muted py-4 small">Belum ada data tersedia.</div>
          ) : (
            <div className="card-sr overflow-hidden mb-4">
              <div className="table-responsive">
                <table className="table table-sr mb-0">
                  <thead><tr><th>makanan</th><th>penerima</th><th>porsi</th><th>kode</th><th>status</th><th>tanggal klaim</th></tr></thead>
                  <tbody>
                    {riw.map(r => (
                      <tr key={r.id_klaim}>
                        <td>{r.makanan?.nama}</td>
                        <td>{r.users?.nama}</td>
                        <td>{r.jumlah_porsi}</td>
                        <td>{r.kode_klaim}</td>
                        <td>{r.status}</td>
                        <td>{new Date(r.tanggal_klaim).toLocaleString('id-ID')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}