import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';

const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'sisarasa-secret-key-2026');

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get('sr_session')?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload.u || null;
  } catch {
    return null;
  }
}

export async function setSession(user) {
  const cookieStore = await cookies();
  const token = await new SignJWT({ u: user })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(secret);
  cookieStore.set('sr_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete('sr_session');
}

export async function setFlash(msg, type = 'info') {
  const cookieStore = await cookies();
  cookieStore.set('sr_flash', JSON.stringify({ msg, type }), {
    httpOnly: true,
    path: '/',
    maxAge: 30,
  });
}

export async function getFlash() {
  const cookieStore = await cookies();
  const raw = cookieStore.get('sr_flash')?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}