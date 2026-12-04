import { redirect } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { getSession, getFlash } from '@/lib/session';
import FlashAlert from '@/components/FlashAlert';
import DonorClient from './DonorClient';

export const instant = false;

export default async function DonorPage({ searchParams }) {
  const user = await getSession();
  if (!user) redirect('/auth');
  if (user.role !== 'donatur') redirect('/');

  await supabase.rpc('expire_claims');
  const params = await searchParams;
  const editId = params?.edit ? parseInt(params.edit, 10) : null;
  const flash = await getFlash();

  const [{ data: kat }, { data: list }, { data: riwRaw }] = await Promise.all([
    supabase.from('kategori').select('*').order('nama_kategori'),
    supabase.from('makanan').select('*, kategori(nama_kategori)').eq('id_donatur', user.id).order('created_at', { ascending: false }),
    supabase.from('klaim').select('*, makanan!inner(nama, id_donatur), users(nama)').eq('makanan.id_donatur', user.id).order('tanggal_klaim', { ascending: false }),
  ]);

  let edit = null;
  if (editId) {
    const { data } = await supabase.from('makanan').select('*').eq('id_makanan', editId).eq('id_donatur', user.id).single();
    edit = data;
  }

  const totalPost = list?.length || 0;
  const porsiDidonasikan = list?.reduce((a, b) => a + b.porsi_total, 0) || 0;
  const porsiTersalur = (riwRaw || []).filter(r => r.status === 'diambil').reduce((a, b) => a + b.jumlah_porsi, 0);

  return (
    <div className="container py-4 pb-5">
      <FlashAlert flash={flash} />
      <DonorClient
        kat={kat || []}
        list={list || []}
        riw={riwRaw || []}
        edit={edit}
        stats={{ makanan: totalPost, porsi_didonasikan: porsiDidonasikan, porsi_tersalur: porsiTersalur }}
      />
    </div>
  );
}