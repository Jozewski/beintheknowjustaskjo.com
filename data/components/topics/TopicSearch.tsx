'use client';

import { Search, X } from 'lucide-react';

interface TopicSearchProps {
  value:    string;
  onChange: (value: string) => void;
}

export default function TopicSearch({ value, onChange }: TopicSearchProps) {
  return (
    <div
      style={{
        display:      'flex',
        alignItems:   'center',
        gap:          '8px',
        background:   'var(--color-gray-100)',
        border:       '0.5px solid var(--color-gray-200)',
        borderRadius: 'var(--radius-sm)',
        padding:      '7px 11px',
        marginBottom: '9px',
        transition:   'border-color 0.15s',
      }}
      onFocusCapture={(e) => {
        (e.currentTarget).style.borderColor = 'var(--color-teal-400)';
      }}
      onBlurCapture={(e) => {
        (e.currentTarget).style.borderColor = 'var(--color-gray-200)';
      }}
    >
      <Search
        size={14}
        aria-hidden="true"
        style={{ color: 'var(--color-gray-400)', flexShrink: 0 }}
      />

      <label htmlFor="topic-search" className="sr-only">
        Search rights topics
      </label>
      <input
        id="topic-search"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search topics — e.g. voting, housing, parole..."
        autoComplete="off"
        style={{
          flex:        1,
          border:      'none',
          background:  'transparent',
          fontSize:    '12px',
          color:       'var(--color-gray-800)',
          outline:     'none',
          minWidth:    0,
        }}
        aria-controls="topics-grid"
        aria-label="Search rights topics"
      />

      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          style={{
            background:  'transparent',
            border:      'none',
            cursor:      'pointer',
            color:       'var(--color-gray-400)',
            display:     'flex',
            padding:     '0',
            flexShrink:  0,
          }}
        >
          <X size={13} />
        </button>
      )}
    </div>
  );
}
