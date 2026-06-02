'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { Stars, Maximize2, X, ChevronDown, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ChatMessage from './ChatMessage';
import ChatSuggestions from './ChatSuggestions';
import ChatInput from './ChatInput';
import Link from 'next/link';

interface ChatPanelProps {
  isOpen:                  boolean;
  onClose:                 () => void;
  jurisdiction:            'federal' | 'state';
  stateCode?:              string;
  stateName?:              string;
  initialTopic?:           string;
  userPlan?:               'registered' | 'guest' | null;
  guestMessagesRemaining?: number;
  onGuestMessageSent?:     () => void;
}

export default function ChatPanel({
  isOpen,
  onClose,
  jurisdiction,
  stateCode,
  stateName,
  initialTopic,
  userPlan,
  guestMessagesRemaining = 5,
  onGuestMessageSent,
}: ChatPanelProps) {
  const [suggestionsVisible, setSuggestionsVisible] = useState(true);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const prevMessageCountRef = useRef(0);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: '/api/chat',
        body: { jurisdiction, stateCode },
      }),
    [jurisdiction, stateCode]
  );

  const { messages, sendMessage, status, error } = useChat({ transport });

  const isLoading = status === 'submitted' || status === 'streaming';

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || isLoading) return;

    setSuggestionsVisible(false);
    setInput('');
    await sendMessage({ text });
  };

  // Pre-fill input when a topic card's "Ask JO" button is clicked
  useEffect(() => {
    if (initialTopic && isOpen) {
      setInput(`Tell me about my rights regarding ${initialTopic}`);
    }
  }, [initialTopic, isOpen, setInput]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  // Hide suggestions and decrement guest count after assistant replies.
  useEffect(() => {
    if (messages.length <= prevMessageCountRef.current) return;

    const latestMessage = messages[messages.length - 1];
    if (latestMessage?.role === 'assistant') {
      setSuggestionsVisible(false);
      onGuestMessageSent?.();
    }

    prevMessageCountRef.current = messages.length;
  }, [messages, onGuestMessageSent]);

  // Hide suggestions when guest limit errors are surfaced.
  useEffect(() => {
    if (error?.message?.includes('guest_limit_reached')) {
      setSuggestionsVisible(false);
    }
  }, [error]);

  // Handle suggestion chip click
  const handleSuggestionSelect = (question: string) => {
    const text = question.trim();
    if (!text || isLoading) return;

    setSuggestionsVisible(false);
    setInput('');
    void sendMessage({ text });
  };

  const greetingText = jurisdiction === 'state' && stateName
    ? `Hi! I'm JO. I can help answer questions about your rights in ${stateName}. How can I help you today?`
    : "Hi! I'm JO. I can help you understand your rights around voting, expungement, housing, employment, police interactions, and supervision. What would you like to know?";

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          key="jo-panel"
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          aria-label="JO — Justice Online AI assistant"
          aria-modal="false"
          style={{
            width:         '272px',
            flexShrink:    0,
            display:       'flex',
            flexDirection: 'column',
            borderLeft:    '0.5px solid var(--color-gray-200)',
            background:    'var(--color-background-primary)',
            height:        'calc(100vh - 52px)',
            position:      'sticky',
            top:           '52px',
            overflowY:     'hidden',
          }}
        >
          {/* ── Header ──────────────────────────────────────────────────────── */}
          <div
            style={{
              background:    'var(--color-navy-900)',
              padding:       '11px 13px',
              display:       'flex',
              alignItems:    'center',
              justifyContent:'space-between',
              flexShrink:    0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
              <div
                aria-hidden="true"
                style={{
                  width:          '26px',
                  height:         '26px',
                  background:     'var(--color-teal-400)',
                  borderRadius:   '50%',
                  display:        'flex',
                  alignItems:     'center',
                  justifyContent: 'center',
                  flexShrink:     0,
                }}
              >
                <Stars size={13} style={{ color: 'white' }} />
              </div>
              <div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'white', lineHeight: 1.2 }}>
                  Just Ask JO
                </div>
                <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.45)' }}>
                  Your AI legal rights assistant
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                aria-label="Close JO panel"
                onClick={onClose}
                style={{
                  background:  'none',
                  border:      'none',
                  color:       'rgba(255,255,255,0.4)',
                  cursor:      'pointer',
                  padding:     '2px',
                  display:     'flex',
                  transition:  'color 0.15s',
                }}
                onMouseEnter={(e) => (e.currentTarget).style.color = 'white'}
                onMouseLeave={(e) => (e.currentTarget).style.color = 'rgba(255,255,255,0.4)'}
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* ── Guest mode card ───────────────────────────────────────────── */}
          {!userPlan && (
            <div
              style={{
                background:  'var(--color-teal-800)',
                padding:     '10px 13px',
                display:     'flex',
                alignItems:  'flex-start',
                gap:         '9px',
                flexShrink:  0,
              }}
            >
              <div
                aria-hidden="true"
                style={{
                  width:          '26px',
                  height:         '26px',
                  background:     'rgba(255,255,255,0.12)',
                  borderRadius:   '50%',
                  display:        'flex',
                  alignItems:     'center',
                  justifyContent: 'center',
                  flexShrink:     0,
                  marginTop:      '1px',
                }}
              >
                <User size={13} style={{ color: 'rgba(255,255,255,0.7)' }} />
              </div>
              <div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'white', marginBottom: '2px' }}>
                  Guest Mode
                </div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.65)', marginBottom: '3px' }}
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {guestMessagesRemaining > 0
                    ? `${guestMessagesRemaining} message${guestMessagesRemaining !== 1 ? 's' : ''} remaining today`
                    : 'Daily limit reached'}
                </div>
                <Link
                  href="/auth?mode=register"
                  style={{ fontSize: '11px', color: 'var(--color-teal-200)', textDecoration: 'underline' }}
                >
                  Sign up for unlimited access.
                </Link>
              </div>
            </div>
          )}

          {/* ── Message log ──────────────────────────────────────────────── */}
          <div
            role="log"
            aria-live="polite"
            aria-label="Conversation with JO"
            aria-relevant="additions"
            className="jo-messages-scroll"
            style={{
              flex:          1,
              overflowY:     'auto',
              padding:       '14px',
              display:       'flex',
              flexDirection: 'column',
              gap:           '10px',
              background:    'var(--color-gray-50)',
            }}
          >
            {/* Greeting */}
            {messages.length === 0 && (
              <ChatMessage role="assistant" content={greetingText} />
            )}

            {messages.map((m) => {
              if (m.role === 'system') return null;

              const content = m.parts
                .filter((part): part is { type: 'text' | 'reasoning'; text: string } =>
                  part.type === 'text' || part.type === 'reasoning'
                )
                .map((part) => part.text)
                .join('\n')
                .trim();

              if (!content) return null;

              return (
                <ChatMessage
                  key={m.id}
                  role={m.role as 'user' | 'assistant'}
                  content={content}
                />
              );
            })}

            {/* Typing indicator */}
            {isLoading && (
              <div
                aria-label="JO is typing"
                style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '10px 12px', background: 'var(--color-background-primary)', border: '0.5px solid var(--color-gray-200)', borderRadius: '10px 10px 10px 3px', width: 'fit-content' }}
              >
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                    style={{ width: '6px', height: '6px', background: 'var(--color-gray-400)', borderRadius: '50%' }}
                  />
                ))}
              </div>
            )}

            {/* Error state */}
            {error && (
              <ChatMessage
                role="assistant"
                content={
                  error.message?.includes('guest_limit_reached')
                    ? "You've reached your daily guest limit. Sign up free for unlimited access to JO."
                    : "Something went wrong. Please try again, or visit LawHelp.org for direct legal help."
                }
              />
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* ── Suggestions (hidden after first message) ─────────────────── */}
          {suggestionsVisible && messages.length === 0 && (
            <ChatSuggestions
              jurisdiction={jurisdiction}
              stateName={stateName}
              onSelect={handleSuggestionSelect}
            />
          )}

          {/* ── Disclaimer ────────────────────────────────────────────────── */}
          <div
            role="note"
            style={{
              padding:    '7px 13px',
              borderTop:  '0.5px solid var(--color-gray-200)',
              fontSize:   '10px',
              color:      'var(--color-gray-400)',
              lineHeight: 1.5,
              flexShrink: 0,
            }}
          >
            JO provides general information, not legal advice. Always consult a qualified
            attorney for your specific case.
          </div>

          {/* ── Input ────────────────────────────────────────────────────── */}
          <form id="jo-chat-form" onSubmit={handleSubmit} style={{ flexShrink: 0 }}>
            <ChatInput
              input={input}
              isLoading={isLoading}
              onChange={handleInputChange}
              onSubmit={handleSubmit}
            />
          </form>

          {/* ── Close JO button ──────────────────────────────────────────── */}
          <button
            type="button"
            onClick={onClose}
            style={{
              width:          '100%',
              background:     'transparent',
              border:         'none',
              borderTop:      '0.5px solid var(--color-gray-200)',
              padding:        '8px',
              fontSize:       '11px',
              color:          'var(--color-gray-500)',
              cursor:         'pointer',
              display:        'flex',
              alignItems:     'center',
              justifyContent: 'center',
              gap:            '4px',
              flexShrink:     0,
              transition:     'background 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget).style.background = 'var(--color-gray-50)'}
            onMouseLeave={(e) => (e.currentTarget).style.background = 'transparent'}
          >
            Close JO <ChevronDown size={12} aria-hidden="true" />
          </button>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
