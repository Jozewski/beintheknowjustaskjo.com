// ─────────────────────────────────────────────────────────────────────────────
//  lib/auth.ts — Be In The Know — Just Ask JO
//  JWT token signing, verification, and httpOnly cookie management.
// ─────────────────────────────────────────────────────────────────────────────

import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

const JWT_SECRET  = process.env.JWT_SECRET as string;
const COOKIE_NAME = 'bitk_token';

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not defined. Generate one and add to .env.local');
}

export interface JWTPayload {
  userId: string;
  email:  string;
  plan:   'registered' | 'guest';
  iat?:   number;
  exp?:   number;
}

// ── Token operations ───────────────────────────────────────────────────────

export function signToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

// ── Server-side cookie read (works in Server Components and API Routes) ────

export async function getAuthUser(): Promise<JWTPayload | null> {
  try {
    const cookieStore = await cookies();
    const token       = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    return verifyToken(token);
  } catch {
    return null;
  }
}

// ── Cookie options ─────────────────────────────────────────────────────────

export const COOKIE_OPTIONS = {
  name:     COOKIE_NAME,
  httpOnly: true,
  secure:   process.env.NODE_ENV === 'production',
  sameSite: 'lax'  as const,
  maxAge:   60 * 60 * 24 * 7,   // 7 days
  path:     '/',
};

// ── Guest cookie ───────────────────────────────────────────────────────────

export const GUEST_COOKIE_NAME = 'bitk_guest';

export const GUEST_COOKIE_OPTIONS = {
  name:     GUEST_COOKIE_NAME,
  httpOnly: true,
  secure:   process.env.NODE_ENV === 'production',
  sameSite: 'lax'  as const,
  maxAge:   60 * 60 * 24 * 30,  // 30 days
  path:     '/',
};
