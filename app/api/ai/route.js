import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getSession } from '@/lib/session';

export async function GET(req) {
  const user = await getSession();
  if (!user || user.role !== 'donatur') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const n = ' ' + (searchParams.get('nama') || '').toLowerCase() + ' ';

  const map = {
    'Makanan Berat': ['nasi', 'ayam', 'soto', 'mie', 'mi ', 'bakso', 'rendang', 'lauk', 'sate', 'gulai', 'pecel', 'geprek'],
    'Roti & Kue': ['roti', 'kue', 'donat', 'brownies', 'bolu', 'pastry', 'cake', 'martabak'],
    'Minuman': ['teh', 'kopi', 'jus', 'susu', 'es ', 'air ', 'minuman'],
    'Buah & Sayur': ['buah', 'sayur', 'apel', 'jeruk', 'pisang', 'bayam', 'wortel', 'salad', 'tomat'],
  };

  let best = '';
  let max = 0;
  for (const [kat, ws] of Object.entries(map)) {
    let c = 0;
    for (const w of ws) {
      if (n.includes(w)) c++;
    }
    if (c > max) {
      max = c;
      best = kat;
    }
  }

  if (!best) return NextResponse.json({ id_kategori: null, nama_kategori: null });

  const { data } = await supabase.from('kategori').select('id_kategori, nama_kategori').eq('nama_kategori', best).single();
  return NextResponse.json(data || { id_kategori: null, nama_kategori: null });
}