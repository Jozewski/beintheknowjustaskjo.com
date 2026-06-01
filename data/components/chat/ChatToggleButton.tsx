'use client';

import { MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface ChatToggleButtonProps {
  onClick: () => void;
}

export default function ChatToggleButton({ onClick }: ChatToggleButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label="Open JO — Just Ask JO AI assistant"
      animate={{
        boxShadow: [
          '0 0 0 0 rgba(29,158,117,0.4)',
          '0 0 0 8px rgba(29,158,117,0)',
          '0 0 0 0 rgba(29,158,117,0)',
        ],
      }}
      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      style={{
        position:       'fixed',
        bottom:         '20px',
        right:          '20px',
        zIndex:         40,
        display:        'flex',
        alignItems:     'center',
        gap:            '7px',
        background:     'var(--color-teal-400)',
        color:          'white',
        border:         'none',
        borderRadius:   'var(--radius-pill)',
        padding:        '11px 18px',
        fontSize:       '13px',
        fontWeight:     600,
        cursor:         'pointer',
      }}
    >
      <MessageCircle size={16} aria-hidden="true" />
      Ask JO
    </motion.button>
  );
}
