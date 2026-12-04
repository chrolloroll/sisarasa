import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getSession, setFlash } from '@/lib/session';

export async function POST(req) {
  const user = await getSession();
  if (!user || user.role !== 'admin') {
    return NextResponse.redirect(new URL('/auth', req.url), 303);
  }

  const form = await req.formData();
  const t = String(form.get('t') || 'laporan');
  const act = String(form.get('act') || '');
  const id = parseInt(form.get('id') || '0', 10);

  let error = null;

  if (act === 'role' && ['donatur', 'penerima', 'admin'].includes(String(form.get('role'))) && id !== user.id) {
    ({ error } = await supabase.from('users').update({ role: String(form.get('role')) }).eq('id_user', id));
  } else if (act === 'deluser' && id !== user.id) {
    ({ error } = await supabase.from('users').delete().eq('id_user', id));
  } else if (act === 'addkat' && String(form.get('nama') || '').trim() !== '') {
    ({ error } = await supabase.from('kategori').insert({ nama_kategori: String(form.get('nama')).trim() }));
  } else if (act === 'renkat' && String(form.get('nama') || '').trim() !== '') {
    ({ error } = await supabase.from('kategori').update({ nama_kategori: String(form.get('nama')).trim() }).eq('id_kategori', id));
  } else if (act === 'delkat') {
    ({ error } = await supabase.from('kategori').delete().eq('id_kategori', id));
  } else if (act === 'delmak') {
    ({ error } = await supabase.from('makanan').delete().eq('id_makanan', id));
  }

  if (error) {
    await setFlash('Gagal: data masih dipakai relasi lain atau nama duplikat.', 'danger');
  } else {
    await setFlash('Perubahan berhasil diproses.', 'success');
  }

  return NextResponse.redirect(new URL(`/admin?t=${t}`, req.url), 303);
}