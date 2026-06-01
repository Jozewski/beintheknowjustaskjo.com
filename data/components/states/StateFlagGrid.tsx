'use client';

import { motion } from 'framer-motion';
import type { StateMetadata } from '@/data/content-data';

interface StateFlagGridProps {
  states:       StateMetadata[];
  selectedCode: string;
  onSelect:     (code: string) => void;
}

export default function StateFlagGrid({
  states,
  selectedCode,
  onSelect,
}: StateFlagGridProps) {
  const publicStates = states.filter(
    (s) => s.enabled && (s.reviewStatus === 'reviewed' || s.reviewStatus === 'approved')
  );

  return (
    <div
      role="group"
      aria-label="Choose a state"
      style={{
        display:        'flex',
        flexWrap:       'wrap',
        gap:            '5px',
        justifyContent: 'center',
        maxWidth:       '520px',
        margin:         '0 auto',
      }}
    >
      {publicStates.map((state, i) => {
        const flagCode   = `us-${state.code.toLowerCase()}`;
        const isSelected = state.code === selectedCode;

        return (
          <motion.button
            key={state.code}
            type="button"
            onClick={() => onSelect(state.code)}
            aria-pressed={isSelected}
            aria-label={state.name}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.012, duration: 0.2 }}
            style={{
              display:        'inline-flex',
              alignItems:     'center',
              gap:            '4px',
              background:     isSelected
                ? 'rgba(29,158,117,0.35)'
                : 'rgba(255,255,255,0.08)',
              border:         `0.5px solid ${isSelected
                ? 'rgba(29,158,117,0.75)'
                : 'rgba(255,255,255,0.18)'}`,
              color:          isSelected ? 'white' : 'rgba(255,255,255,0.82)',
              borderRadius:   'var(--radius-pill)',
              padding:        '4px 8px',
              fontSize:       '11px',
              cursor:         'pointer',
              transition:     'background 0.15s, border-color 0.15s',
              whiteSpace:     'nowrap',
              fontWeight:     isSelected ? 500 : 400,
            }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
          >
            <img
              src={`https://flagcdn.com/w20/${flagCode}.png`}
              alt=""
              width={14}
              height={9}
              loading="lazy"
              style={{ verticalAlign: 'middle', borderRadius: '1px' }}
            />
            {state.name}
          </motion.button>
        );
      })}
    </div>
  );
}
