'use client';

import { Send, Loader2 } from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';

interface ChatInputProps {
  input:     string;
  isLoading: boolean;
  onChange:  (e: ChangeEvent<HTMLInputElement>) => void;
  onSubmit:  (e: FormEvent<HTMLFormElement>) => void;
}

export default function ChatInput({
  input,
  isLoading,
  onChange,
  onSubmit,
}: ChatInputProps) {
  return (
    <form
      onSubmit={onSubmit}
      style={{
        padding:      '9px 12px',
        borderTop:    '0.5px solid var(--color-gray-200)',
        display:      'flex',
        alignItems:   'center',
        gap:          '7px',
        background:   'var(--color-background-primary)',
      }}
    >
      <label htmlFor="jo-chat-input" className="sr-only">
        Ask JO a question
      </label>
      <input
        id="jo-chat-input"
        type="text"
        value={input}
        onChange={onChange}
        placeholder={isLoading ? 'JO is thinking...' : 'Type your message...'}
        disabled={isLoading}
        autoComplete="off"
        maxLength={500}
        aria-describedby="jo-input-hint"
        style={{
          flex:         1,
          background:   'var(--color-gray-100)',
          border:       '0.5px solid var(--color-gray-200)',
          borderRadius: 'var(--radius-sm)',
          padding:      '7px 10px',
          fontSize:     '12px',
          color:        'var(--color-gray-800)',
          outline:      'none',
          transition:   'border-color 0.15s',
          opacity:      isLoading ? 0.6 : 1,
          minWidth:     0,
        }}
        onFocus={(e) => {
          e.target.style.borderColor = 'var(--color-teal-400)';
        }}
        onBlur={(e) => {
          e.target.style.borderColor = 'var(--color-gray-200)';
        }}
      />
      <span id="jo-input-hint" className="sr-only">
        Press Enter or click Send to submit your question to JO
      </span>

      <button
        type="submit"
        disabled={isLoading || !input.trim()}
        aria-label="Send message to JO"
        style={{
          background:    isLoading || !input.trim()
            ? 'var(--color-gray-300)'
            : 'var(--color-teal-400)',
          color:         'white',
          border:        'none',
          borderRadius:  'var(--radius-sm)',
          padding:       '7px 8px',
          cursor:        isLoading || !input.trim() ? 'not-allowed' : 'pointer',
          display:       'flex',
          alignItems:    'center',
          justifyContent:'center',
          flexShrink:    0,
          transition:    'background 0.15s',
        }}
      >
        {isLoading ? (
          <Loader2 size={14} className="animate-spin" aria-hidden="true" />
        ) : (
          <Send size={14} aria-hidden="true" />
        )}
      </button>
    </form>
  );
}
