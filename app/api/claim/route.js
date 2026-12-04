import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { supabase } from '@/lib/supabase';
import { getSession, setFlash } from '@/lib/session';

export async function POST(req) {
  const user = await getSession();
  if (!user || user.role !== 'penerima') {
    await setFlash('Silakan login dulu.', 'warning');
    return NextResponse.redirect(new URL('/auth', req.url), 303);
  }

  const form = await req.formData();
  const id = parseInt(form.get('id') || '0', 10);
  const jumlah = parseInt(form.get('jumlah') || '0', 10);

  if (jumlah < 1) {
    await setFlash('Jumlah porsi tidak valid.', 'danger');
    return NextResponse.redirect(new URL('/', req.url), 303);
  }

  const kode = crypto.randomBytes(4).toString('hex').toUpperCase();
  const { error } = await supabase.rpc('proses_klaim', {
    p_id_makanan: id,
    p_id_penerima: user.id,
    p_jumlah: jumlah,
    p_kode: kode,
  });

  if (error) {
    await setFlash(error.message || 'Gagal memproses klaim.', 'danger');
    return NextResponse.redirect(new URL('/', req.url), 303);
  }

  await setFlash(`Klaim berhasil! Kode pengambilan Anda: ${kode}`, 'success');
  return NextResponse.redirect(new URL('/my', req.url), 303);
}