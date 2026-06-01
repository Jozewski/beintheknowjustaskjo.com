'use client';

import { ExternalLink, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import type { TopicEntry, TopicDefinition } from '@/data/content-data';

interface TopicCardProps {
  entry:      TopicEntry;
  definition: TopicDefinition;
  onAskJo:   (topicTitle: string) => void;
}

const BADGE_LABEL: Record<string, string> = {
  'State Law':            'State Law',
  'State Supervision Law':'State Supervision Law',
  'Supervision-Specific': 'State Supervision Law',
  'Federal Law':          'Federal Law',
};

export default function TopicCard({ entry, definition, onAskJo }: TopicCardProps) {
  const isSupervision = definition.badgeVariant === 'supervision';
  const badgeColor    = isSupervision ? 'var(--color-teal-600)' : 'var(--color-teal-400)';
  const badgeLabel    = isSupervision
    ? 'State Supervision Law'
    : entry.jurisdiction === 'federal' ? 'Federal Law' : 'State Law';

  return (
    <motion.article
      id={entry.topicId}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      whileHover={{ y: -2 }}
      style={{
        background:    'var(--color-background-primary)',
        border:        '0.5px solid var(--color-gray-200)',
        borderRadius:  'var(--radius-md)',
        padding:       '13px',
        display:       'flex',
        flexDirection: 'column',
        boxShadow:     'var(--shadow-md)',
        transition:    'box-shadow 0.2s ease',
      }}
    >
      {/* ── Header: icon + badge + title ──────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '10px' }}>
        {/* Icon */}
        <div
          aria-hidden="true"
          style={{
            width:           '28px',
            height:          '28px',
            background:      'var(--color-teal-50)',
            borderRadius:    '7px',
            display:         'flex',
            alignItems:      'center',
            justifyContent:  'center',
            flexShrink:      0,
          }}
          dangerouslySetInnerHTML={{ __html: definition.icon }}
        />
        {/* Badge + title */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize:       '9px',
              fontWeight:     600,
              textTransform:  'uppercase',
              letterSpacing:  '0.07em',
              color:          badgeColor,
              marginBottom:   '2px',
            }}
          >
            {badgeLabel}
          </div>
          <h3
            style={{
              fontSize:    '12px',
              fontWeight:  600,
              color:       'var(--color-gray-900)',
              lineHeight:  1.3,
              margin:      0,
            }}
          >
            {definition.title}
          </h3>
        </div>
      </div>

      {/* ── Summary ───────────────────────────────────────────────────────── */}
      <p
        style={{
          fontSize:     '11px',
          color:        'var(--color-gray-500)',
          lineHeight:   1.6,
          margin:       '0 0 10px',
          flex:         1,
        }}
      >
        {entry.summary}
      </p>

      {/* ── Resources ─────────────────────────────────────────────────────── */}
      {entry.resources.length > 0 && (
        <div style={{ marginBottom: '10px' }}>
          <div
            style={{
              fontSize:       '9px',
              fontWeight:     600,
              textTransform:  'uppercase',
              letterSpacing:  '0.1em',
              color:          'var(--color-gray-400)',
              marginBottom:   '5px',
            }}
          >
            {entry.jurisdiction === 'state' ? 'State Resources' : 'Federal Resources'}
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
            {entry.resources.map((resource, i) => (
              <li key={i}>
                {resource.url ? (
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontSize:       '11px',
                      color:          'var(--color-teal-400)',
                      textDecoration: 'none',
                      display:        'flex',
                      alignItems:     'center',
                      gap:            '4px',
                    }}
                    onMouseEnter={(e) => (e.currentTarget).style.textDecoration = 'underline'}
                    onMouseLeave={(e) => (e.currentTarget).style.textDecoration = 'none'}
                  >
                    <ExternalLink size={10} aria-hidden="true" />
                    {resource.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <span style={{ fontSize: '11px', color: 'var(--color-gray-400)' }}>
                    {resource.label}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── Learn more ────────────────────────────────────────────────────── */}
      {entry.learnMoreUrl && (
        <a
          href={entry.learnMoreUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontSize:       '11px',
            fontWeight:     600,
            color:          'var(--color-teal-400)',
            textDecoration: 'none',
            marginBottom:   '10px',
            display:        'inline-flex',
            alignItems:     'center',
            gap:            '3px',
          }}
        >
          Learn more →
          <span className="sr-only"> about {definition.title} (opens in a new tab)</span>
        </a>
      )}

      {/* ── Ask JO button ─────────────────────────────────────────────────── */}
      <button
        type="button"
        onClick={() => onAskJo(definition.title)}
        style={{
          marginTop:      'auto',
          borderTop:      '0.5px solid var(--color-gray-100)',
          paddingTop:     '10px',
          width:          '100%',
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'center',
          gap:            '5px',
          background:     'var(--color-teal-50)',
          border:         '0.5px solid var(--color-teal-200)',
          borderRadius:   'var(--radius-sm)',
          padding:        '7px',
          fontSize:       '11px',
          fontWeight:     600,
          color:          'var(--color-teal-800)',
          cursor:         'pointer',
          transition:     'background 0.15s',
        }}
        onMouseEnter={(e) => (e.currentTarget).style.background = 'var(--color-teal-100)'}
        onMouseLeave={(e) => (e.currentTarget).style.background = 'var(--color-teal-50)'}
      >
        <MessageCircle size={11} aria-hidden="true" />
        Ask JO about this topic
      </button>
    </motion.article>
  );
}
