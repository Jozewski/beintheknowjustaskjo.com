'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';

interface SiteHeaderProps {
  userEmail?: string | null;
  onLogout?: () => void;
}

export default function SiteHeader({ userEmail, onLogout }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      style={{
        position:       'sticky',
        top:            0,
        zIndex:         50,
        height:         '52px',
        background:     'rgba(255,255,255,0.88)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        borderBottom:   '0.5px solid var(--color-gray-200)',
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'space-between',
        padding:        '0 20px',
        gap:            '12px',
      }}
    >
      {/* ── Brand ─────────────────────────────────────────────────────────── */}
      <Link
        href="/"
        style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', flexShrink: 0 }}
        aria-label="Be In The Know — Just Ask JO — home"
      >
        {/* JO circle logo */}
        <div
          aria-hidden="true"
          style={{
            width:           '32px',
            height:          '32px',
            background:      'var(--color-teal-800)',
            borderRadius:    '50%',
            display:         'flex',
            alignItems:      'center',
            justifyContent:  'center',
            flexShrink:      0,
          }}
        >
          <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-teal-200)', letterSpacing: '-0.02em' }}>
            JO
          </span>
        </div>

        {/* Brand text */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-gray-900)', lineHeight: 1.2, whiteSpace: 'nowrap' }}>
            Be In The Know — Just Ask JO
          </div>
          <div style={{ fontSize: '10px', color: 'var(--color-gray-500)', lineHeight: 1.2 }}>
            Know Your Rights. Protect Your Future.
          </div>
        </div>
      </Link>

      {/* ── Desktop nav ───────────────────────────────────────────────────── */}
      <nav
        aria-label="Main navigation"
        style={{ display: 'flex', alignItems: 'center', gap: '14px' }}
        className="hidden-mobile"
      >
        <a
          href="#topics"
          style={{ fontSize: '12px', color: 'var(--color-gray-500)', textDecoration: 'none', cursor: 'pointer' }}
        >
          Topics
        </a>
        <a
          href="#disclaimer"
          style={{ fontSize: '12px', color: 'var(--color-gray-500)', textDecoration: 'none', cursor: 'pointer' }}
        >
          Disclaimer
        </a>
        <a
          href="https://www.lawhelp.org"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontSize:       '12px',
            fontWeight:     600,
            color:          'white',
            background:     'var(--color-teal-400)',
            borderRadius:   'var(--radius-pill)',
            padding:        '6px 14px',
            textDecoration: 'none',
            transition:     'background 0.15s, transform 0.15s',
            display:        'inline-block',
          }}
          onMouseEnter={(e) => {
            (e.target as HTMLElement).style.background = 'var(--color-teal-600)';
            (e.target as HTMLElement).style.transform = 'scale(1.02)';
          }}
          onMouseLeave={(e) => {
            (e.target as HTMLElement).style.background = 'var(--color-teal-400)';
            (e.target as HTMLElement).style.transform = 'scale(1)';
          }}
        >
          Find Legal Aid
        </a>

        {/* Auth */}
        {userEmail ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width:          '28px',
                height:         '28px',
                background:     'var(--color-teal-50)',
                border:         '0.5px solid var(--color-teal-400)',
                borderRadius:   '50%',
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
                fontSize:       '11px',
                fontWeight:     600,
                color:          'var(--color-teal-800)',
              }}
              aria-label={`Signed in as ${userEmail}`}
            >
              {userEmail[0].toUpperCase()}
            </div>
            <button
              onClick={onLogout}
              style={{
                fontSize:    '12px',
                color:       'var(--color-gray-500)',
                background:  'transparent',
                border:      'none',
                cursor:      'pointer',
                padding:     '4px 0',
              }}
            >
              Log out
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Link
              href="/auth?mode=login"
              style={{
                fontSize:       '12px',
                color:          'var(--color-teal-400)',
                border:         '0.5px solid var(--color-teal-400)',
                borderRadius:   'var(--radius-pill)',
                padding:        '5px 13px',
                textDecoration: 'none',
                background:     'transparent',
              }}
            >
              Log in
            </Link>
            <Link
              href="/auth?mode=register"
              style={{
                fontSize:       '12px',
                fontWeight:     600,
                color:          'white',
                background:     'var(--color-teal-400)',
                borderRadius:   'var(--radius-pill)',
                padding:        '6px 14px',
                textDecoration: 'none',
              }}
            >
              Sign up
            </Link>
          </div>
        )}
      </nav>

      {/* ── Mobile hamburger ──────────────────────────────────────────────── */}
      <button
        className="show-mobile"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={mobileOpen}
        style={{
          background:  'transparent',
          border:      'none',
          cursor:      'pointer',
          color:       'var(--color-gray-600)',
          display:     'none',
          padding:     '4px',
        }}
      >
        {mobileOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* ── Mobile menu overlay ───────────────────────────────────────────── */}
      {mobileOpen && (
        <div
          style={{
            position:   'fixed',
            top:        '52px',
            left:       0,
            right:      0,
            background: 'white',
            borderBottom: '0.5px solid var(--color-gray-200)',
            padding:    '16px 20px',
            zIndex:     49,
            display:    'flex',
            flexDirection: 'column',
            gap:        '14px',
          }}
          role="navigation"
          aria-label="Mobile navigation"
        >
          <a href="#topics" onClick={() => setMobileOpen(false)} style={{ fontSize: '14px', color: 'var(--color-gray-700)', textDecoration: 'none' }}>Topics</a>
          <a href="#disclaimer" onClick={() => setMobileOpen(false)} style={{ fontSize: '14px', color: 'var(--color-gray-700)', textDecoration: 'none' }}>Disclaimer</a>
          <a href="https://www.lawhelp.org" target="_blank" rel="noopener noreferrer" style={{ fontSize: '14px', color: 'var(--color-teal-400)', textDecoration: 'none' }}>Find Legal Aid →</a>
          <hr style={{ border: 'none', borderTop: '0.5px solid var(--color-gray-200)' }} />
          <Link href="/auth?mode=login" onClick={() => setMobileOpen(false)} style={{ fontSize: '14px', color: 'var(--color-gray-700)', textDecoration: 'none' }}>Log in</Link>
          <Link href="/auth?mode=register" onClick={() => setMobileOpen(false)} style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-teal-400)', textDecoration: 'none' }}>Sign up free</Link>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .hidden-mobile { display: none !important; }
          .show-mobile   { display: flex !important; }
        }
      `}</style>
    </header>
  );
}
