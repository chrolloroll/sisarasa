import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { getSession, getFlash } from '@/lib/session';
import FlashAlert from '@/components/FlashAlert';

export const instant = false;

export default async function AdminPage({ searchParams }) {
  const user = await getSession();
  if (!user) redirect('/auth');
  if (user.role !== 'admin') redirect('/');

  await supabase.rpc('expire_claims');
  const params = await searchParams;
  const t = params?.t || 'laporan';
  const flash = await getFlash();

  const [{ data: users }, { data: makanan }, { data: klaim }, { data: kategori }] = await Promise.all([
    supabase.from('users').select('*').order('id_user'),
    supabase.from('makanan').select('*, users(nama), kategori(nama_kategori)').order('id_makanan', { ascending: false }),
    supabase.from('klaim').select('*, makanan(nama, id_kategori, id_donatur), users(nama)').order('tanggal_klaim', { ascending: false }),
    supabase.from('kategori').select('*').order('id_kategori'),
  ]);

  const uList = users || [];
  const mList = makanan || [];
  const kList = klaim || [];
  const catList = kategori || [];
  const tersalur = kList.filter(c => c.status === 'diambil').reduce((a, b) => a + b.jumlah_porsi, 0);

  const tabs = {
    laporan: ['Laporan & Log', 'bi-bar-chart'],
    users: ['Pengguna', 'bi-people'],
    kategori: ['Kategori', 'bi-tags'],
    makanan: ['Daftar Makanan', 'bi-box-seam'],
  };

  return (
    <div className="container py-4 pb-5">
      <FlashAlert flash={flash} />

      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h3 className="fw-bold mb-1">Dashboard Monitoring Admin</h3>
          <p className="text-muted small mb-0">Pantau statistik penyaluran, manajemen pengguna, kategori, dan daftar makanan.</p>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="stat-card">
            <div className="stat-icon bg-primary-subtle text-primary"><i className="bi bi-people"></i></div>
            <div><div className="fs-4 fw-bold">{uList.length}</div><div className="small text-muted">Total Pengguna</div></div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="stat-card">
            <div className="stat-icon bg-success-subtle text-success"><i className="bi bi-bowl-hot"></i></div>
            <div><div className="fs-4 fw-bold">{mList.length}</div><div className="small text-muted">Total Makanan</div></div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="stat-card">
            <div className="stat-icon bg-warning-subtle text-warning"><i className="bi bi-receipt"></i></div>
            <div><div className="fs-4 fw-bold">{kList.length}</div><div className="small text-muted">Transaksi Klaim</div></div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#ECFDF5', color: '#059669' }}><i className="bi bi-check2-circle"></i></div>
            <div><div className="fs-4 fw-bold">{tersalur}</div><div className="small text-muted">Porsi Tersalur</div></div>
          </div>
        </div>
      </div>

      <ul className="nav nav-pills gap-2 mb-4">
        {Object.entries(tabs).map(([key, meta]) => (
          <li className="nav-item" key={key}>
            <Link className={`nav-link rounded-pill px-4 ${t === key ? 'active' : ''}`} href={`/admin?t=${key}`}>
              <i className={`bi ${meta[1]} me-1`}></i>{meta[0]}
            </Link>
          </li>
        ))}
      </ul>

      {t === 'users' && (
        <div className="card-sr overflow-hidden">
          <div className="table-responsive">
            <table className="table table-sr mb-0">
              <thead><tr><th>ID</th><th>Nama</th><th>Email</th><th>Telepon</th><th>Role</th><th>Aksi</th></tr></thead>
              <tbody>
                {uList.map(u => (
                  <tr key={u.id_user}>
                    <td>#{u.id_user}</td>
                    <td className="fw-bold">{u.nama}</td>
                    <td>{u.email}</td>
                    <td className="small text-muted">{u.telepon || '-'}</td>
                    <td>
                      <form method="post" action="/api/admin" className="d-flex gap-1">
                        <input type="hidden" name="t" value={t} />
                        <input type="hidden" name="act" value="role" />
                        <input type="hidden" name="id" value={u.id_user} />
                        <select name="role" className="form-select form-select-sm rounded-3" defaultValue={u.role}>
                          <option value="donatur">donatur</option>
                          <option value="penerima">penerima</option>
                          <option value="admin">admin</option>
                        </select>
                        <button className="btn btn-sm btn-outline-primary rounded-3">Ubah</button>
                      </form>
                    </td>
                    <td>
                      <form method="post" action="/api/admin" className="d-inline">
                        <input type="hidden" name="t" value={t} />
                        <input type="hidden" name="act" value="deluser" />
                        <input type="hidden" name="id" value={u.id_user} />
                        <button className="btn btn-sm btn-outline-danger rounded-3">Hapus</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {t === 'kategori' && (
        <>
          <form method="post" action="/api/admin" className="d-flex gap-2 mb-3" style={{ maxWidth: '440px' }}>
            <input type="hidden" name="t" value={t} />
            <input type="hidden" name="act" value="addkat" />
            <input className="form-control form-control-sr" name="nama" placeholder="Nama kategori baru..." required />
            <button className="btn btn-sr-primary text-nowrap">Tambah</button>
          </form>
          <div className="card-sr overflow-hidden" style={{ maxWidth: '600px' }}>
            <table className="table table-sr mb-0">
              <thead><tr><th>ID</th><th>Nama Kategori</th><th>Aksi</th></tr></thead>
              <tbody>
                {catList.map(c => (
                  <tr key={c.id_kategori}>
                    <td>#{c.id_kategori}</td>
                    <td>
                      <form method="post" action="/api/admin" className="d-flex gap-2">
                        <input type="hidden" name="t" value={t} />
                        <input type="hidden" name="act" value="renkat" />
                        <input type="hidden" name="id" value={c.id_kategori} />
                        <input className="form-control form-control-sm rounded-3" name="nama" defaultValue={c.nama_kategori} />
                        <button className="btn btn-sm btn-outline-primary rounded-3">Simpan</button>
                      </form>
                    </td>
                    <td>
                      <form method="post" action="/api/admin" className="d-inline">
                        <input type="hidden" name="t" value={t} />
                        <input type="hidden" name="act" value="delkat" />
                        <input type="hidden" name="id" value={c.id_kategori} />
                        <button className="btn btn-sm btn-outline-danger rounded-3">Hapus</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {t === 'makanan' && (
        <div className="card-sr overflow-hidden">
          <div className="table-responsive">
            <table className="table table-sr mb-0">
              <thead><tr><th>ID</th><th>Makanan</th><th>Donatur</th><th>Kategori</th><th>Sisa</th><th>Batas Ambil</th><th>Aksi</th></tr></thead>
              <tbody>
                {mList.map(m => (
                  <tr key={m.id_makanan}>
                    <td>#{m.id_makanan}</td>
                    <td className="fw-bold">{m.nama}</td>
                    <td>{m.users?.nama}</td>
                    <td><span className="badge bg-success-subtle text-success rounded-pill">{m.kategori?.nama_kategori}</span></td>
                    <td className="fw-bold text-success">{m.porsi_tersedia}/{m.porsi_total}</td>
                    <td className="small">{new Date(m.batas_ambil).toLocaleString('id-ID')}</td>
                    <td>
                      <form method="post" action="/api/admin" className="d-inline">
                        <input type="hidden" name="t" value={t} />
                        <input type="hidden" name="act" value="delmak" />
                        <input type="hidden" name="id" value={m.id_makanan} />
                        <button className="btn btn-sm btn-outline-danger rounded-3">Hapus</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {t === 'laporan' && (
        <>
          <h5 className="fw-bold mb-2">Penyaluran per Kategori</h5>
          <div className="card-sr overflow-hidden mb-4">
            <div className="table-responsive">
              <table className="table table-sr mb-0">
                <thead><tr><th>kategori</th><th>jumlah makanan</th><th>total porsi</th><th>porsi tersalur</th></tr></thead>
                <tbody>
                  {catList.map(c => {
                    const mk = mList.filter(m => m.id_kategori === c.id_kategori);
                    const totP = mk.reduce((a, b) => a + b.porsi_total, 0);
                    const salur = kList.filter(k => k.status === 'diambil' && k.makanan?.id_kategori === c.id_kategori).reduce((a, b) => a + b.jumlah_porsi, 0);
                    return (
                      <tr key={c.id_kategori}>
                        <td>{c.nama_kategori}</td>
                        <td>{mk.length}</td>
                        <td>{totP}</td>
                        <td>{salur}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <h5 className="fw-bold mb-2">Peringkat Donatur</h5>
          <div className="card-sr overflow-hidden mb-4">
            <div className="table-responsive">
              <table className="table table-sr mb-0">
                <thead><tr><th>donatur</th><th>jumlah makanan</th><th>porsi tersalur</th></tr></thead>
                <tbody>
                  {uList
                    .filter(u => mList.some(m => m.id_donatur === u.id_user))
                    .map(u => {
                      const jml = mList.filter(m => m.id_donatur === u.id_user).length;
                      const salur = kList.filter(k => k.status === 'diambil' && k.makanan?.id_donatur === u.id_user).reduce((a, b) => a + b.jumlah_porsi, 0);
                      return { id: u.id_user, nama: u.nama, jml, salur };
                    })
                    .sort((a, b) => b.salur - a.salur)
                    .map(r => (
                      <tr key={r.id}>
                        <td>{r.nama}</td>
                        <td>{r.jml}</td>
                        <td>{r.salur}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          <h5 className="fw-bold mb-2">Log Transaksi Klaim Terbaru</h5>
          <div className="card-sr overflow-hidden mb-4">
            <div className="table-responsive">
              <table className="table table-sr mb-0">
                <thead><tr><th>kode</th><th>makanan</th><th>penerima</th><th>porsi</th><th>status</th><th>waktu</th></tr></thead>
                <tbody>
                  {kList.slice(0, 20).map(c => (
                    <tr key={c.id_klaim}>
                      <td>{c.kode_klaim}</td>
                      <td>{c.makanan?.nama}</td>
                      <td>{c.users?.nama}</td>
                      <td>{c.jumlah_porsi}</td>
                      <td>{c.status}</td>
                      <td>{new Date(c.tanggal_klaim).toLocaleString('id-ID')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <h5 className="fw-bold mb-2">Status Klaim Keseluruhan</h5>
          <div className="card-sr overflow-hidden mb-4">
            <div className="table-responsive">
              <table className="table table-sr mb-0">
                <thead><tr><th>status</th><th>jumlah klaim</th><th>total porsi</th></tr></thead>
                <tbody>
                  {['menunggu', 'diambil', 'batal', 'kadaluarsa']
                    .map(st => {
                      const items = kList.filter(k => k.status === st);
                      return { st, count: items.length, sum: items.reduce((a, b) => a + b.jumlah_porsi, 0) };
                    })
                    .filter(x => x.count > 0)
                    .map(x => (
                      <tr key={x.st}>
                        <td>{x.st}</td>
                        <td>{x.count}</td>
                        <td>{x.sum}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}