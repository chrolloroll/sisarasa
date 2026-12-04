'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar({ user }) {
  const pathname = usePathname();

  return (
    <nav className="navbar navbar-expand-lg navbar-sr sticky-top">
      <div className="container">
        <Link className="brand-logo" href="/">
          <span className="brand-icon"><i className="bi bi-flower1"></i></span> SisaRasa
        </Link>
        <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#srNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="srNav">
          <ul className="navbar-nav me-auto ms-lg-4 gap-1 mt-2 mt-lg-0">
            <li className="nav-item">
              <Link className={`nav-link nav-link-sr ${pathname === '/' ? 'active' : ''}`} href="/">
                <i className="bi bi-compass me-1"></i>Jelajahi
              </Link>
            </li>
            {user?.role === 'penerima' && (
              <li className="nav-item">
                <Link className={`nav-link nav-link-sr ${pathname === '/my' ? 'active' : ''}`} href="/my">
                  <i className="bi bi-bag-check me-1"></i>Klaim Saya
                </Link>
              </li>
            )}
            {user?.role === 'donatur' && (
              <li className="nav-item">
                <Link className={`nav-link nav-link-sr ${pathname === '/donor' ? 'active' : ''}`} href="/donor">
                  <i className="bi bi-box2-heart me-1"></i>Dashboard Donatur
                </Link>
              </li>
            )}
            {user?.role === 'admin' && (
              <li className="nav-item">
                <Link className={`nav-link nav-link-sr ${pathname === '/admin' ? 'active' : ''}`} href="/admin">
                  <i className="bi bi-shield-check me-1"></i>Admin Panel
                </Link>
              </li>
            )}
          </ul>
          <div className="d-flex align-items-center gap-2 mt-3 mt-lg-0">
            {user ? (
              <>
                {user.role === 'donatur' && (
                  <Link href="/donor" className="btn btn-sr-primary btn-sm">
                    <i className="bi bi-plus-circle me-1"></i>Donasi Makanan
                  </Link>
                )}
                <div className="dropdown">
                  <button className="btn btn-light border rounded-pill px-3 py-1 d-flex align-items-center gap-2 dropdown-toggle" data-bs-toggle="dropdown">
                    <i className="bi bi-person-circle text-success"></i>
                    <span className="fw-semibold small">{user.nama}</span>
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0 rounded-3 mt-2">
                    <li>
                      <span className="dropdown-item-text small text-muted">
                        Peran: <strong className="text-capitalize">{user.role}</strong>
                      </span>
                    </li>
                    <li><hr className="dropdown-divider" /></li>
                    {user.role === 'penerima' && (
                      <li><Link className="dropdown-item" href="/my"><i className="bi bi-bag-check me-2"></i>Klaim & Riwayat</Link></li>
                    )}
                    {user.role === 'donatur' && (
                      <li><Link className="dropdown-item" href="/donor"><i className="bi bi-speedometer2 me-2"></i>Panel Donatur</Link></li>
                    )}
                    {user.role === 'admin' && (
                      <li><Link className="dropdown-item" href="/admin"><i className="bi bi-sliders me-2"></i>Admin Panel</Link></li>
                    )}
                    <li>
                      <a className="dropdown-item text-danger" href="/api/auth?out=1">
                        <i className="bi bi-box-arrow-right me-2"></i>Logout
                      </a>
                    </li>
                  </ul>
                </div>
              </>
            ) : (
              <>
                <Link className="btn btn-outline-success rounded-3 fw-semibold px-3" href="/auth">Login</Link>
                <Link className="btn btn-sr-primary px-3" href="/auth?m=register">Daftar / Donatur</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}