import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';
import { Suspense } from 'react';
import Script from 'next/script';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getSession } from '@/lib/session';

export const metadata = {
  title: 'SisaRasa — Komunitas Penyalur Makanan Berlebih',
  description: 'Kurangi food waste di sekitar kampus, kos, warung makan & katering.',
};

async function NavbarSession() {
  const user = await getSession();
  return <Navbar user={user} />;
}

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <head>
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" />
        <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet" />
      </head>
      <body>
        <Suspense fallback={<Navbar user={null} />}>
          <NavbarSession />
        </Suspense>
        {children}
        <Footer />
        <Script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}