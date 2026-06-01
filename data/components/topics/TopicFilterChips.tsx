'use client';

import { CheckSquare, Trash2, Home, Briefcase, Shield, UserCheck } from 'lucide-react';
import type { TopicId } from '@/data/content-data';

const CHIPS: Array<{ id: TopicId; label: string; icon: React.ReactNode }> = [
  { id: 'voting',      label: 'Voting',        icon: <CheckSquare size={11} aria-hidden="true" /> },
  { id: 'expungement', label: 'Expungement',   icon: <Trash2      size={11} aria-hidden="true" /> },
  { id: 'housing',     label: 'Housing',       icon: <Home        size={11} aria-hidden="true" /> },
  { id: 'employment',  label: 'Employment',    icon: <Briefcase   size={11} aria-hidden="true" /> },
  { id: 'police',      label: 'Police',        icon: <Shield      size={11} aria-hidden="true" /> },
  { id: 'supervision', label: 'Supervision',   icon: <UserCheck   size={11} aria-hidden="true" /> },
];

interface TopicFilterChipsProps {
  activeTopics: TopicId[];
}

export default function TopicFilterChips({ activeTopics }: TopicFilterChipsProps) {
  const handleClick = (topicId: TopicId) => {
    const el = document.getElementById(topicId);
    if (!el) return;

    el.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Brief highlight on the card
    const card = el as HTMLElement;
    const originalBorder = card.style.borderColor;
    card.style.borderColor = 'var(--color-teal-400)';
    card.style.transition  = 'border-color 0.3s';
    setTimeout(() => {
      card.style.borderColor = originalBorder;
    }, 1200);
  };

  return (
    <div
      style={{
        display:    'flex',
        gap:        '5px',
        flexWrap:   'wrap',
        marginBottom: '12px',
      }}
      role="navigation"
      aria-label="Jump to topic"
    >
      {CHIPS.filter((c) => activeTopics.includes(c.id)).map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={() => handleClick(chip.id)}
          aria-label={`Jump to ${chip.label}`}
          style={{
            display:      'inline-flex',
            alignItems:   'center',
            gap:          '4px',
            background:   'var(--color-background-primary)',
            border:       '0.5px solid var(--color-gray-200)',
            borderRadius: 'var(--radius-pill)',
            padding:      '5px 11px',
            fontSize:     '11px',
            color:        'var(--color-gray-500)',
            cursor:       'pointer',
            transition:   'background 0.15s, border-color 0.15s, color 0.15s',
          }}
          onMouseEnter={(e) => {
            const btn = e.currentTarget;
            btn.style.background   = 'var(--color-teal-50)';
            btn.style.borderColor  = 'var(--color-teal-400)';
            btn.style.color        = 'var(--color-teal-800)';
          }}
          onMouseLeave={(e) => {
            const btn = e.currentTarget;
            btn.style.background  = 'var(--color-background-primary)';
            btn.style.borderColor = 'var(--color-gray-200)';
            btn.style.color       = 'var(--color-gray-500)';
          }}
        >
          {chip.icon}
          {chip.label}
        </button>
      ))}
    </div>
  );
}
