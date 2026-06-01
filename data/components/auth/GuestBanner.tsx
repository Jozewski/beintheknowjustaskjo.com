'use client';

import Link from 'next/link';
import { User } from 'lucide-react';

interface GuestBannerProps {
  messagesRemaining: number;
}

export default function GuestBanner({ messagesRemaining }: GuestBannerProps) {
  const atLimit = messagesRemaining <= 0;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        background:    atLimit ? 'var(--color-amber-50)' : 'var(--color-teal-50)',
        border:        `0.5px solid ${atLimit ? 'var(--color-amber-200)' : 'var(--color-teal-200)'}`,
        borderRadius:  'var(--radius-sm)',
        padding:       '9px 14px',
        display:       'flex',
        alignItems:    'center',
        justifyContent:'space-between',
        gap:           '10px',
        marginBottom:  '14px',
        flexWrap:      'wrap',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <User
          size={14}
          aria-hidden="true"
          style={{ color: atLimit ? 'var(--color-amber-800)' : 'var(--color-teal-400)', flexShrink: 0 }}
        />
        <span
          style={{
            fontSize: '12px',
            color:    atLimit ? 'var(--color-amber-800)' : 'var(--color-teal-800)',
          }}
        >
          {atLimit ? (
            <>You have reached your daily guest limit.</>
          ) : (
            <>
              You are in <strong style={{ fontWeight: 600 }}>guest mode</strong> —{' '}
              {messagesRemaining} JO question{messagesRemaining !== 1 ? 's' : ''} remaining today.
            </>
          )}
        </span>
      </div>

      <Link
        href="/auth?mode=register"
        style={{
          fontSize:       '11px',
          fontWeight:     600,
          color:          'white',
          background:     atLimit ? 'var(--color-amber-800)' : 'var(--color-teal-400)',
          borderRadius:   '6px',
          padding:        '5px 12px',
          textDecoration: 'none',
          whiteSpace:     'nowrap',
          flexShrink:     0,
        }}
      >
        Sign up free
      </Link>
    </div>
  );
}
