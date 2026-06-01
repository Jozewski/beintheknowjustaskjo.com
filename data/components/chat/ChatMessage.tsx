'use client';

import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';

interface ChatMessageProps {
  role:    'user' | 'assistant';
  content: string;
}

function formatContent(text: string) {
  // Convert **bold** and newlines to React-friendly HTML
  return text
    .split('\n')
    .map((line, i) => (
      <span key={i}>
        {line.split(/(\*\*[^*]+\*\*)/).map((part, j) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={j}>{part.slice(2, -2)}</strong>
          ) : (
            part
          )
        )}
        {i < text.split('\n').length - 1 && <br />}
      </span>
    ));
}

export default function ChatMessage({ role, content }: ChatMessageProps) {
  const isJO = role === 'assistant';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
      style={{
        display:       'flex',
        alignItems:    'flex-end',
        gap:           '7px',
        flexDirection: isJO ? 'row' : 'row-reverse',
      }}
    >
      {/* JO avatar — only on JO messages */}
      {isJO && (
        <div
          aria-hidden="true"
          style={{
            width:           '24px',
            height:          '24px',
            background:      'var(--color-teal-400)',
            borderRadius:    '50%',
            display:         'flex',
            alignItems:      'center',
            justifyContent:  'center',
            flexShrink:      0,
            marginBottom:    '2px',
          }}
        >
          <Shield size={12} style={{ color: 'white' }} />
        </div>
      )}

      {/* Bubble */}
      <div
        style={{
          maxWidth:      '88%',
          padding:       '10px 12px',
          borderRadius:  isJO ? '10px 10px 10px 3px' : '10px 10px 3px 10px',
          background:    isJO ? 'var(--color-background-primary)' : 'var(--color-teal-400)',
          border:        isJO ? '0.5px solid var(--color-gray-200)' : 'none',
          color:         isJO ? 'var(--color-gray-800)' : 'white',
          fontSize:      '12px',
          lineHeight:    1.6,
          wordBreak:     'break-word',
        }}
      >
        {formatContent(content)}
      </div>
    </motion.div>
  );
}
