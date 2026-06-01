'use client';

import { motion } from 'framer-motion';

interface JurisdictionToggleProps {
  jurisdiction: 'federal' | 'state';
  onChange:     (value: 'federal' | 'state') => void;
}

export default function JurisdictionToggle({
  jurisdiction,
  onChange,
}: JurisdictionToggleProps) {
  return (
    <div
      role="group"
      aria-label="Choose jurisdiction"
      style={{
        display:        'inline-flex',
        background:     'rgba(255,255,255,0.1)',
        borderRadius:   'var(--radius-pill)',
        padding:        '3px',
        gap:            '2px',
        position:       'relative',
      }}
    >
      {(['federal', 'state'] as const).map((option) => {
        const isActive = jurisdiction === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            aria-pressed={isActive}
            style={{
              position:       'relative',
              padding:        '5px 18px',
              borderRadius:   'var(--radius-pill)',
              border:         'none',
              background:     'transparent',
              color:          isActive ? 'var(--color-gray-900)' : 'rgba(255,255,255,0.6)',
              fontSize:       '12px',
              fontWeight:     isActive ? 600 : 400,
              cursor:         'pointer',
              transition:     'color 0.15s',
              zIndex:         1,
              whiteSpace:     'nowrap',
            }}
          >
            {/* Animated active pill background */}
            {isActive && (
              <motion.div
                layoutId="jurisdiction-pill"
                style={{
                  position:     'absolute',
                  inset:        0,
                  background:   'white',
                  borderRadius: 'var(--radius-pill)',
                  zIndex:       -1,
                }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            {option === 'federal' ? 'Federal' : 'State'}
          </button>
        );
      })}
    </div>
  );
}
