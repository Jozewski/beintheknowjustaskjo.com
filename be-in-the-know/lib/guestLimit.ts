// ─────────────────────────────────────────────────────────────────────────────
//  lib/guestLimit.ts — Be In The Know — Just Ask JO
//  Guest session token management and daily message limit enforcement.
// ─────────────────────────────────────────────────────────────────────────────

import { cookies } from 'next/headers';
import crypto from 'crypto';
import { connectDB } from '@/lib/mongodb';
import ChatSession from '@/models/ChatSession';
import ChatMessage from '@/models/ChatMessage';
import { GUEST_COOKIE_NAME, GUEST_COOKIE_OPTIONS } from '@/lib/auth';

const DAILY_LIMIT = parseInt(process.env.GUEST_DAILY_LIMIT ?? '5', 10);

// ── Guest token ────────────────────────────────────────────────────────────

export async function getGuestToken(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    return cookieStore.get(GUEST_COOKIE_NAME)?.value ?? null;
  } catch {
    return null;
  }
}

export function generateGuestToken(): string {
  return crypto.randomUUID();
}

// ── Daily message count ────────────────────────────────────────────────────

export async function getGuestMessageCount(guestToken: string): Promise<number> {
  await connectDB();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const sessions = await ChatSession.find({
    guestToken,
    createdAt: { $gte: today },
  }).select('_id');

  if (!sessions.length) return 0;

  const sessionIds = sessions.map((s) => s._id);

  return ChatMessage.countDocuments({
    sessionId: { $in: sessionIds },
    role:      'user',
  });
}

export async function isGuestAtLimit(guestToken: string): Promise<boolean> {
  const count = await getGuestMessageCount(guestToken);
  return count >= DAILY_LIMIT;
}

export async function getGuestMessagesRemaining(
  guestToken: string | null
): Promise<number> {
  if (!guestToken) return DAILY_LIMIT;
  const count = await getGuestMessageCount(guestToken);
  return Math.max(0, DAILY_LIMIT - count);
}

export { DAILY_LIMIT, GUEST_COOKIE_OPTIONS };
