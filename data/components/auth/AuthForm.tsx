'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import Link from 'next/link';

interface AuthFormProps {
  initialMode?: 'login' | 'register';
}

export default function AuthForm({ initialMode = 'login' }: AuthFormProps) {
  const router = useRouter();
  const [mode,       setMode]       = useState<'login' | 'register'>(initialMode);
  const [email,      setEmail]      = useState('');
  const [password,   setPassword]   = useState('');
  const [showPass,   setShowPass]   = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState('');
  const [success,    setSuccess]    = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ action: mode, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Please try again.');
        return;
      }

      if (mode === 'register') {
        setSuccess('Account created! Redirecting...');
      }

      setTimeout(() => router.push('/'), 500);
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        maxWidth:      '360px',
        width:         '100%',
        background:    'var(--color-background-primary)',
        border:        '0.5px solid var(--color-gray-200)',
        borderRadius:  'var(--radius-lg)',
        padding:       '28px 24px',
        boxShadow:     'var(--shadow-xl)',
      }}
    >
      {/* ── Logo ────────────────────────────────────────────────────────── */}
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <Link href="/" style={{ textDecoration: 'none' }}>
          <div
            style={{
              width:          '40px',
              height:         '40px',
              background:     'var(--color-teal-800)',
              borderRadius:   '50%',
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              margin:         '0 auto 8px',
            }}
            aria-hidden="true"
          >
            <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-teal-200)', letterSpacing: '-0.02em' }}>JO</span>
          </div>
          <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-gray-900)' }}>
            Be In The Know — Just Ask JO
          </div>
        </Link>
      </div>

      {/* ── Mode tabs ───────────────────────────────────────────────────── */}
      <div
        role="tablist"
        aria-label="Login or create account"
        style={{
          display:      'flex',
          background:   'var(--color-gray-100)',
          borderRadius: 'var(--radius-sm)',
          padding:      '3px',
          marginBottom: '20px',
          gap:          '2px',
        }}
      >
        {(['login', 'register'] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => { setMode(m); setError(''); setSuccess(''); }}
            style={{
              flex:         1,
              padding:      '7px',
              borderRadius: '6px',
              border:       'none',
              background:   mode === m ? 'white' : 'transparent',
              fontSize:     '12px',
              fontWeight:   mode === m ? 600 : 400,
              color:        mode === m ? 'var(--color-gray-900)' : 'var(--color-gray-500)',
              cursor:       'pointer',
              transition:   'background 0.15s',
              boxShadow:    mode === m ? 'var(--shadow-sm)' : 'none',
            }}
          >
            {m === 'login' ? 'Log in' : 'Create account'}
          </button>
        ))}
      </div>

      {/* ── Form ────────────────────────────────────────────────────────── */}
      <form onSubmit={handleSubmit} noValidate>
        {/* Email */}
        <div style={{ marginBottom: '12px' }}>
          <label
            htmlFor="auth-email"
            style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--color-gray-700)', marginBottom: '5px' }}
          >
            Email address
          </label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete={mode === 'login' ? 'email' : 'email'}
            placeholder="your@email.com"
            style={{
              width:        '100%',
              padding:      '9px 11px',
              border:       '0.5px solid var(--color-gray-200)',
              borderRadius: 'var(--radius-sm)',
              fontSize:     '13px',
              color:        'var(--color-gray-800)',
              outline:      'none',
              boxSizing:    'border-box',
              transition:   'border-color 0.15s',
            }}
            onFocus={(e) => e.target.style.borderColor = 'var(--color-teal-400)'}
            onBlur={(e) =>  e.target.style.borderColor = 'var(--color-gray-200)'}
          />
        </div>

        {/* Password */}
        <div style={{ marginBottom: '16px' }}>
          <label
            htmlFor="auth-password"
            style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--color-gray-700)', marginBottom: '5px' }}
          >
            Password
            {mode === 'register' && (
              <span style={{ fontWeight: 400, color: 'var(--color-gray-400)', marginLeft: '6px' }}>
                (minimum 8 characters)
              </span>
            )}
          </label>
          <div style={{ position: 'relative' }}>
            <input
              id="auth-password"
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder="Password"
              style={{
                width:        '100%',
                padding:      '9px 36px 9px 11px',
                border:       '0.5px solid var(--color-gray-200)',
                borderRadius: 'var(--radius-sm)',
                fontSize:     '13px',
                color:        'var(--color-gray-800)',
                outline:      'none',
                boxSizing:    'border-box',
                transition:   'border-color 0.15s',
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--color-teal-400)'}
              onBlur={(e) =>  e.target.style.borderColor = 'var(--color-gray-200)'}
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              aria-label={showPass ? 'Hide password' : 'Show password'}
              style={{
                position:    'absolute',
                right:       '10px',
                top:         '50%',
                transform:   'translateY(-50%)',
                background:  'none',
                border:      'none',
                cursor:      'pointer',
                color:       'var(--color-gray-400)',
                display:     'flex',
                padding:     '2px',
              }}
            >
              {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </div>

        {/* Error / success messages */}
        {error && (
          <div
            role="alert"
            style={{
              background:   'var(--color-amber-50)',
              border:       '0.5px solid var(--color-amber-200)',
              borderRadius: 'var(--radius-xs)',
              padding:      '8px 11px',
              fontSize:     '12px',
              color:        'var(--color-amber-800)',
              marginBottom: '12px',
            }}
          >
            {error}
          </div>
        )}
        {success && (
          <div
            role="status"
            style={{
              background:   'var(--color-teal-50)',
              border:       '0.5px solid var(--color-teal-200)',
              borderRadius: 'var(--radius-xs)',
              padding:      '8px 11px',
              fontSize:     '12px',
              color:        'var(--color-teal-800)',
              marginBottom: '12px',
            }}
          >
            {success}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          style={{
            width:          '100%',
            padding:        '10px',
            background:     loading ? 'var(--color-gray-300)' : 'var(--color-teal-400)',
            color:          'white',
            border:         'none',
            borderRadius:   'var(--radius-sm)',
            fontSize:       '13px',
            fontWeight:     600,
            cursor:         loading ? 'not-allowed' : 'pointer',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            gap:            '7px',
            transition:     'background 0.15s',
            marginBottom:   '14px',
          }}
          onMouseEnter={(e) => { if (!loading) e.currentTarget.style.background = 'var(--color-teal-600)'; }}
          onMouseLeave={(e) => { if (!loading) e.currentTarget.style.background = 'var(--color-teal-400)'; }}
        >
          {loading && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}
          {mode === 'login' ? 'Log in' : 'Create account'}
        </button>

        {/* Guest option */}
        <div style={{ textAlign: 'center' }}>
          <Link
            href="/"
            style={{ fontSize: '12px', color: 'var(--color-gray-500)', textDecoration: 'none' }}
            onMouseEnter={(e) => (e.target as HTMLElement).style.color = 'var(--color-gray-800)'}
            onMouseLeave={(e) => (e.target as HTMLElement).style.color = 'var(--color-gray-500)'}
          >
            Continue as guest →
          </Link>
        </div>
      </form>
    </div>
  );
}
