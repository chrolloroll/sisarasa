import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { supabase } from '@/lib/supabase';
import { getSession, setFlash } from '@/lib/session';

export async function POST(req) {
  const user = await getSession();
  if (!user || user.role !== 'donatur') {
    return NextResponse.redirect(new URL('/auth', req.url), 303);
  }

  const form = await req.formData();
  const act = String(form.get('act') || '');

  try {
    if (act === 'simpan') {
      const id = parseInt(form.get('id') || '0', 10);
      const nama = String(form.get('nama') || '').trim();
      const deskripsi = String(form.get('deskripsi') || '').trim();
      const lokasi = String(form.get('lokasi') || '').trim();
      const id_kategori = parseInt(form.get('id_kategori') || '0', 10);
      const porsi = parseInt(form.get('porsi') || '0', 10);
      const batasRaw = String(form.get('batas') || '');
      const batasDate = new Date(batasRaw);

      if (!nama || !lokasi || porsi < 1 || isNaN(batasDate.getTime()) || !id_kategori) {
        throw new Error('Input tidak valid.');
      }
      if (!id && batasDate.getTime() <= Date.now()) {
        throw new Error('Batas waktu harus di masa depan.');
      }

      let fotoUrl = null;
      const file = form.get('foto');
      if (file && typeof file === 'object' && file.size > 0) {
        if (file.size > 2 * 1024 * 1024) throw new Error('Foto gagal/lebih dari 2MB.');
        const extMap = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
        const ext = extMap[file.type];
        if (!ext) throw new Error('Format foto harus JPG/PNG/WEBP.');

        const fileName = `${crypto.randomBytes(8).toString('hex')}.${ext}`;
        const buffer = Buffer.from(await file.arrayBuffer());
        const { error: upErr } = await supabase.storage.from('uploads').upload(fileName, buffer, {
          contentType: file.type,
        });
        if (upErr) throw new Error('Gagal mengunggah foto.');
        const { data: pub } = supabase.storage.from('uploads').getPublicUrl(fileName);
        fotoUrl = pub.publicUrl;
      }

      if (id) {
        const { data: o } = await supabase.from('makanan').select('*').eq('id_makanan', id).eq('id_donatur', user.id).single();
        if (!o) throw new Error('Data tidak ditemukan.');
        const diklaim = o.porsi_total - o.porsi_tersedia;
        if (porsi < diklaim) throw new Error(`Total porsi minimal ${diklaim} (sudah diklaim).`);

        const payload = {
          nama,
          deskripsi,
          lokasi,
          id_kategori,
          porsi_total: porsi,
          porsi_tersedia: porsi - diklaim,
          batas_ambil: batasDate.toISOString(),
        };
        if (fotoUrl) payload.foto = fotoUrl;

        const { error } = await supabase.from('makanan').update(payload).eq('id_makanan', id);
        if (error) throw new Error('Gagal memperbarui data makanan.');
      } else {
        const { error } = await supabase.from('makanan').insert({
          id_donatur: user.id,
          id_kategori,
          nama,
          deskripsi,
          lokasi,
          foto: fotoUrl,
          porsi_total: porsi,
          porsi_tersedia: porsi,
          batas_ambil: batasDate.toISOString(),
        });
        if (error) throw new Error('Gagal menyimpan data makanan.');
      }
      await setFlash('Data makanan berhasil disimpan.', 'success');
    } else if (act === 'habis') {
      const id = parseInt(form.get('id') || '0', 10);
      await supabase.from('makanan').update({ porsi_tersedia: 0 }).eq('id_makanan', id).eq('id_donatur', user.id);
      await setFlash('Stok makanan ditandai habis.', 'info');
    } else if (act === 'hapus') {
      const id = parseInt(form.get('id') || '0', 10);
      const { error } = await supabase.from('makanan').delete().eq('id_makanan', id).eq('id_donatur', user.id);
      if (error) throw new Error('Gagal: data masih terkait relasi / error database.');
      await setFlash('Makanan dihapus.', 'success');
    } else if (act === 'konfirmasi') {
      const kode = String(form.get('kode') || '').trim().toUpperCase();
      const { data: c } = await supabase
        .from('klaim')
        .select('id_klaim, jumlah_porsi, makanan!inner(nama, batas_ambil, id_donatur)')
        .eq('kode_klaim', kode)
        .eq('makanan.id_donatur', user.id)
        .eq('status', 'menunggu')
        .single();

      if (!c) throw new Error('Kode tidak valid / bukan milik donasi Anda / sudah diproses.');
      if (new Date(c.makanan.batas_ambil).getTime() <= Date.now()) {
        throw new Error('Batas waktu pengambilan sudah lewat.');
      }

      await supabase.from('konfirmasi_pengambilan').insert({ id_klaim: c.id_klaim, dikonfirmasi_oleh: user.id });
      await supabase.from('klaim').update({ status: 'diambil' }).eq('id_klaim', c.id_klaim);
      await setFlash(`Pengambilan terkonfirmasi: ${c.jumlah_porsi} porsi ${c.makanan.nama}.`, 'success');
    }
  } catch (err) {
    await setFlash(err.message || 'Terjadi kesalahan.', 'danger');
  }

  return NextResponse.redirect(new URL('/donor', req.url), 303);
}