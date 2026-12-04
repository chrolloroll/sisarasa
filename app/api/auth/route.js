import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { supabase } from '@/lib/supabase';
import { setSession, clearSession, setFlash } from '@/lib/session';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get('out')) {
    await clearSession();
  }
  return NextResponse.redirect(new URL('/', req.url), 303);
}

export async function POST(req) {
  const form = await req.formData();
  const mode = form.get('mode') === 'register' ? 'register' : 'login';
  const email = String(form.get('email') || '').trim().toLowerCase();
  const password = String(form.get('password') || '');

  if (mode === 'register') {
    const nama = String(form.get('nama') || '').trim();
    const role = String(form.get('role') || '');
    const telepon = String(form.get('telepon') || '').trim();

    if (nama.length < 3 || !email.includes('@') || password.length < 6 || !['donatur', 'penerima'].includes(role)) {
      await setFlash('Input tidak valid (nama min 3, email valid, password min 6).', 'danger');
      return NextResponse.redirect(new URL('/auth?m=register', req.url), 303);
    }

    const hash = await bcrypt.hash(password, 10);
    const { error } = await supabase
      .from('users')
      .insert({ nama, email, password: hash, role, telepon });

    if (error) {
      console.error('Supabase insert error:', error);
      const msg = error.code === '23505'
        ? 'Email sudah terdaftar.'
        : `Gagal mendaftar: ${error.message}`;
      await setFlash(msg, 'danger');
      return NextResponse.redirect(new URL('/auth?m=register', req.url), 303);
    }

    await setFlash('Registrasi berhasil, silakan login.', 'success');
    return NextResponse.redirect(new URL('/auth', req.url), 303);
  } else {
    const { data: u, error: loginError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (loginError) {
      console.error('Supabase login error:', loginError);
      await setFlash(`Gagal terhubung ke database: ${loginError.message}`, 'danger');
      return NextResponse.redirect(new URL('/auth', req.url), 303);
    }

    if (u && (await bcrypt.compare(password, u.password))) {
      await setSession({ id: u.id_user, nama: u.nama, role: u.role });
      const dest = { admin: '/admin', donatur: '/donor', penerima: '/' }[u.role] || '/';
      return NextResponse.redirect(new URL(dest, req.url), 303);
    }

    await setFlash('Email atau password salah.', 'danger');
    return NextResponse.redirect(new URL('/auth', req.url), 303);
  }
}