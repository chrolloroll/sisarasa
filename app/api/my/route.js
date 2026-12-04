import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getSession, setFlash } from '@/lib/session';

export async function POST(req) {
  const user = await getSession();
  if (!user || user.role !== 'penerima') {
    return NextResponse.redirect(new URL('/auth', req.url), 303);
  }

  const form = await req.formData();
  const id = parseInt(form.get('id') || '0', 10);

  const { error } = await supabase.rpc('batal_klaim', {
    p_id_klaim: id,
    p_id_penerima: user.id,
  });

  if (error) {
    await setFlash(error.message || 'Klaim tidak bisa dibatalkan.', 'danger');
  } else {
    await setFlash('Klaim dibatalkan dan stok dikembalikan.', 'success');
  }

  return NextResponse.redirect(new URL('/my', req.url), 303);
}