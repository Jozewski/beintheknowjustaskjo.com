'use client';

import type { StateMetadata } from '@/data/content-data';

interface StateSelectedSummaryProps {
  state:  StateMetadata;
  onBack: () => void;
}

export default function StateSelectedSummary({
  state,
  onBack,
}: StateSelectedSummaryProps) {
  const flagCode = `us-${state.code.toLowerCase()}`;

  return (
    <div
      style={{
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'center',
        gap:            '12px',
        flexWrap:       'wrap',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <img
          src={`https://flagcdn.com/w40/${flagCode}.png`}
          alt=""
          width={32}
          height={21}
          loading="lazy"
          style={{ borderRadius: '2px' }}
        />
        <span style={{ fontSize: '13px', color: 'white', fontWeight: 500 }}>
          {state.name}
        </span>
      </div>
      <button
        type="button"
        onClick={onBack}
        style={{
          fontSize:       '11px',
          color:          'rgba(255,255,255,0.65)',
          border:         '0.5px solid rgba(255,255,255,0.25)',
          borderRadius:   'var(--radius-pill)',
          padding:        '4px 12px',
          background:     'transparent',
          cursor:         'pointer',
          transition:     'color 0.15s, border-color 0.15s',
        }}
        onMouseEnter={(e) => {
          (e.currentTarget).style.color = 'white';
          (e.currentTarget).style.borderColor = 'rgba(255,255,255,0.5)';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget).style.color = 'rgba(255,255,255,0.65)';
          (e.currentTarget).style.borderColor = 'rgba(255,255,255,0.25)';
        }}
      >
        ← Back to state selection
      </button>
    </div>
  );
}
