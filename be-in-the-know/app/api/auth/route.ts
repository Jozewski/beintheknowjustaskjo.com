// ─────────────────────────────────────────────────────────────────────────────
//  app/api/auth/route.ts — Be In The Know — Just Ask JO
//  POST: register · login · logout
// ─────────────────────────────────────────────────────────────────────────────

import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import { signToken, COOKIE_OPTIONS } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { action, email, password } = body;

    if (!action) {
      return NextResponse.json({ error: 'Action is required' }, { status: 400 });
    }

    // ── REGISTER ────────────────────────────────────────────────────────────
    if (action === 'register') {
      if (!email || !password) {
        return NextResponse.json(
          { error: 'Email and password are required' },
          { status: 400 }
        );
      }

      if (password.length < 8) {
        return NextResponse.json(
          { error: 'Password must be at least 8 characters' },
          { status: 400 }
        );
      }

      const existing = await User.findOne({ email: email.toLowerCase().trim() });
      if (existing) {
        return NextResponse.json(
          { error: 'An account with that email already exists' },
          { status: 409 }
        );
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const user = await User.create({
        email:        email.toLowerCase().trim(),
        passwordHash,
        plan:         'registered',
      });

      const token = signToken({
        userId: user._id.toString(),
        email:  user.email,
        plan:   'registered',
      });

      const response = NextResponse.json({
        success: true,
        email:   user.email,
        plan:    'registered',
      });

      response.cookies.set({ ...COOKIE_OPTIONS, value: token });
      return response;
    }

    // ── LOGIN ────────────────────────────────────────────────────────────────
    if (action === 'login') {
      if (!email || !password) {
        return NextResponse.json(
          { error: 'Email and password are required' },
          { status: 400 }
        );
      }

      const user = await User.findOne({ email: email.toLowerCase().trim() });
      if (!user) {
        return NextResponse.json(
          { error: 'No account found with that email' },
          { status: 401 }
        );
      }

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return NextResponse.json(
          { error: 'Incorrect password' },
          { status: 401 }
        );
      }

      const token = signToken({
        userId: user._id.toString(),
        email:  user.email,
        plan:   user.plan,
      });

      const response = NextResponse.json({
        success: true,
        email:   user.email,
        plan:    user.plan,
      });

      response.cookies.set({ ...COOKIE_OPTIONS, value: token });
      return response;
    }

    // ── LOGOUT ───────────────────────────────────────────────────────────────
    if (action === 'logout') {
      const response = NextResponse.json({ success: true });
      response.cookies.delete(COOKIE_OPTIONS.name);
      return response;
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err) {
    console.error('/api/auth error:', err);
    return NextResponse.json(
      { error: 'Server error. Please try again.' },
      { status: 500 }
    );
  }
}
