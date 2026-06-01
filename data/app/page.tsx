'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Send } from 'lucide-react';
import SiteHeader         from '@/data/components/layout/SiteHeader';
import SiteFooter         from '@/data/components/layout/SiteFooter';
import JurisdictionToggle from '@/data/components/topics/JurisdictionToggle';
import StateFlagGrid      from '@/data/components/states/StateFlagGrid';
import StateSelectedSummary from '@/data/components/states/StateSelectedSummary';
import TopicCard          from '@/data/components/topics/TopicCard';
import TopicSearch        from '@/data/components/topics/TopicSearch';
import TopicFilterChips   from '@/data/components/topics/TopicFilterChips';
import GuestBanner        from '@/data/components/auth/GuestBanner';
import ChatPanel          from '@/data/components/chat/ChatPanel';
import ChatToggleButton   from '@/data/components/chat/ChatToggleButton';
import { siteContent }    from '@/data/content-data';
import type { TopicId, TopicEntry } from '@/data/content-data';

const HERO_SUGGESTIONS = [
  'Can I vote after a felony conviction?',
  'What is expungement?',
  'Can a landlord reject my application?',
  'Rights during a police stop',
];

export default function HomePage() {
  // ── Page state ─────────────────────────────────────────────────────────
  const [jurisdiction,    setJurisdiction]    = useState<'federal' | 'state'>('federal');
  const [stateCode,       setStateCode]       = useState('');
  const [isSelectingState,setIsSelectingState]= useState(false);
  const [searchQuery,     setSearchQuery]     = useState('');
  const [chatOpen,        setChatOpen]        = useState(false);
  const [initialTopic,    setInitialTopic]    = useState<string | undefined>();
  const [heroInput,       setHeroInput]       = useState('');
  const [userEmail,       setUserEmail]       = useState<string | null>(null);
  const [guestRemaining,  setGuestRemaining]  = useState(5);

  // ── Check auth on mount ─────────────────────────────────────────────────
  useEffect(() => {
    const stored = document.cookie
      .split('; ')
      .find((c) => c.startsWith('bitk_token='));
    if (!stored) return;
    // Decode JWT payload (no verification needed client-side — just display)
    try {
      const payload = JSON.parse(atob(stored.split('=')[1].split('.')[1]));
      setUserEmail(payload.email ?? null);
    } catch { /* silent */ }
  }, []);

  // ── Handle Ask JO from a topic card ────────────────────────────────────
  const handleAskJo = useCallback((topicTitle: string) => {
    setInitialTopic(topicTitle);
    setChatOpen(true);
  }, []);

  // ── Handle hero input → open JO ────────────────────────────────────────
  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!heroInput.trim()) return;
    setInitialTopic(heroInput.trim());
    setChatOpen(true);
    setHeroInput('');
  };

  // ── Topic filtering ─────────────────────────────────────────────────────
  const activeEntries: TopicEntry[] = siteContent.entries.filter((e) => {
    if (jurisdiction === 'federal') {
      return e.jurisdiction === 'federal' &&
             (e.reviewStatus === 'reviewed' || e.reviewStatus === 'approved');
    }
    if (!stateCode) return false;
    return (
      e.jurisdiction === 'state' &&
      e.stateCode === stateCode &&
      (e.reviewStatus === 'reviewed' || e.reviewStatus === 'approved')
    );
  });

  const filteredEntries = searchQuery.trim()
    ? activeEntries.filter((e) => {
        const q     = searchQuery.toLowerCase();
        const title = siteContent.topicDefinitions[e.topicId]?.title?.toLowerCase() ?? '';
        return (
          title.includes(q) ||
          e.summary.toLowerCase().includes(q) ||
          e.keywords.toLowerCase().includes(q)
        );
      })
    : activeEntries;

  // Sort by topicOrder
  const orderedEntries = siteContent.topicOrder
    .map((id) => filteredEntries.find((e) => e.topicId === id))
    .filter((e): e is TopicEntry => !!e);

  const selectedState = stateCode
    ? siteContent.states.find((s) => s.code === stateCode)
    : undefined;

  const stateName = selectedState?.name;

  const activeTopicIds = orderedEntries.map((e) => e.topicId as TopicId);

  // ── Logout ──────────────────────────────────────────────────────────────
  const handleLogout = async () => {
    await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' }),
    });
    setUserEmail(null);
    window.location.reload();
  };

  const heroCopy = siteContent.heroCopy[jurisdiction];

  return (
    <>
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <SiteHeader userEmail={userEmail} onLogout={handleLogout} />

      {/* ── Two-column page layout ─────────────────────────────────────────── */}
      <div
        style={{
          display:   'flex',
          alignItems:'flex-start',
          minHeight: 'calc(100vh - 52px)',
          background:'var(--color-gray-50)',
        }}
      >
        {/* ── Main content column ─────────────────────────────────────────── */}
        <main style={{ flex: 1, minWidth: 0, overflowX: 'hidden' }}>

          {/* ── Hero section ──────────────────────────────────────────────── */}
          <section
            aria-labelledby="hero-heading"
            style={{
              background: 'linear-gradient(135deg, var(--color-navy-900) 0%, var(--color-teal-800) 100%)',
              padding:    '36px 20px 32px',
              textAlign:  'center',
              position:   'relative',
              overflow:   'hidden',
            }}
          >
            {/* Subtle dot pattern */}
            <div
              aria-hidden="true"
              style={{
                position:   'absolute',
                inset:      0,
                backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)',
                backgroundSize:  '24px 24px',
                pointerEvents:   'none',
              }}
            />

            <div style={{ position: 'relative', zIndex: 1 }}>
              {/* Eyebrow */}
              <div
                style={{
                  display:       'inline-block',
                  background:    'rgba(29,158,117,0.25)',
                  color:         '#5DCAA5',
                  fontSize:      '10px',
                  fontWeight:    600,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  padding:       '4px 14px',
                  borderRadius:  'var(--radius-pill)',
                  marginBottom:  '14px',
                }}
              >
                {heroCopy.eyebrow}
              </div>

              {/* H1 */}
              <h1
                id="hero-heading"
                style={{
                  fontSize:   'clamp(24px, 5vw, 38px)',
                  fontWeight: 700,
                  color:      'white',
                  margin:     '0 0 8px',
                  lineHeight: 1.1,
                }}
              >
                {heroCopy.heading}
              </h1>

              {/* Subtitle */}
              <p
                style={{
                  fontSize:  '12px',
                  color:     'rgba(255,255,255,0.62)',
                  maxWidth:  '400px',
                  margin:    '0 auto 22px',
                  lineHeight:1.65,
                }}
              >
                {heroCopy.description}
              </p>

              {/* Hero JO input */}
              <form
                onSubmit={handleHeroSubmit}
                style={{
                  background:   'white',
                  borderRadius: '12px',
                  padding:      '4px 4px 4px 14px',
                  display:      'flex',
                  alignItems:   'center',
                  gap:          '8px',
                  maxWidth:     '500px',
                  margin:       '0 auto 12px',
                  boxShadow:    '0 4px 24px rgba(0,0,0,0.25)',
                }}
              >
                <MessageCircle
                  size={15}
                  aria-hidden="true"
                  style={{ color: 'var(--color-gray-400)', flexShrink: 0 }}
                />
                <label htmlFor="hero-jo-input" className="sr-only">
                  Ask JO anything about your rights
                </label>
                <input
                  id="hero-jo-input"
                  type="text"
                  value={heroInput}
                  onChange={(e) => setHeroInput(e.target.value)}
                  placeholder="Ask JO anything about your rights..."
                  style={{
                    flex:       1,
                    border:     'none',
                    background: 'transparent',
                    fontSize:   '13px',
                    color:      'var(--color-gray-800)',
                    outline:    'none',
                    padding:    '10px 0',
                    minWidth:   0,
                  }}
                />
                <button
                  type="submit"
                  style={{
                    background:   'var(--color-teal-400)',
                    color:        'white',
                    border:       'none',
                    borderRadius: '8px',
                    padding:      '9px 14px',
                    fontSize:     '12px',
                    fontWeight:   600,
                    cursor:       'pointer',
                    display:      'flex',
                    alignItems:   'center',
                    gap:          '5px',
                    whiteSpace:   'nowrap',
                    flexShrink:   0,
                    transition:   'background 0.15s',
                  }}
                  aria-label="Ask JO your question"
                  onMouseEnter={(e) => (e.currentTarget).style.background = 'var(--color-teal-600)'}
                  onMouseLeave={(e) => (e.currentTarget).style.background = 'var(--color-teal-400)'}
                >
                  Ask JO
                  <Send size={12} aria-hidden="true" />
                </button>
              </form>

              {/* Suggestion chips */}
              <div
                style={{
                  display:        'flex',
                  flexWrap:       'wrap',
                  gap:            '7px',
                  justifyContent: 'center',
                  maxWidth:       '520px',
                  margin:         '0 auto 18px',
                }}
              >
                {HERO_SUGGESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => { setInitialTopic(q); setChatOpen(true); }}
                    style={{
                      background:   'rgba(255,255,255,0.1)',
                      border:       '0.5px solid rgba(255,255,255,0.2)',
                      color:        'rgba(255,255,255,0.88)',
                      fontSize:     '11px',
                      padding:      '5px 11px',
                      borderRadius: 'var(--radius-pill)',
                      cursor:       'pointer',
                      transition:   'background 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget).style.background = 'rgba(255,255,255,0.18)'}
                    onMouseLeave={(e) => (e.currentTarget).style.background = 'rgba(255,255,255,0.1)'}
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Jurisdiction toggle */}
              <div style={{ marginBottom: jurisdiction === 'state' ? '16px' : '4px' }}>
                <JurisdictionToggle
                  jurisdiction={jurisdiction}
                  onChange={(val) => {
                    setJurisdiction(val);
                    if (val === 'federal') {
                      setStateCode('');
                      setIsSelectingState(false);
                    }
                  }}
                />
              </div>

              {/* State selector — slides in when State is active */}
              <AnimatePresence>
                {jurisdiction === 'state' && (
                  <motion.div
                    key="state-selector"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    style={{ overflow: 'hidden' }}
                  >
                    <div style={{ paddingTop: '4px' }}>
                      <p
                        style={{
                          fontSize:     '10px',
                          color:        'rgba(255,255,255,0.4)',
                          marginBottom: '10px',
                        }}
                      >
                        {siteContent.stateSelectorCopy.prompt}
                      </p>

                      {selectedState && !isSelectingState ? (
                        <StateSelectedSummary
                          state={selectedState}
                          onBack={() => setIsSelectingState(true)}
                        />
                      ) : (
                        <StateFlagGrid
                          states={siteContent.states}
                          selectedCode={stateCode}
                          onSelect={(code) => {
                            setStateCode(code);
                            setIsSelectingState(false);
                          }}
                        />
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Browse link */}
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginTop: '16px' }}>
                or explore rights topics below ↓
              </p>
            </div>
          </section>

          {/* ── Topics section ─────────────────────────────────────────────── */}
          <section
            id="topics"
            tabIndex={-1}
            aria-label={jurisdiction === 'state' && stateName
              ? `${stateName} rights topics`
              : 'Federal rights topics'}
            style={{ padding: '20px 16px' }}
          >
            {/* Section header */}
            <div
              style={{
                display:        'flex',
                alignItems:     'flex-start',
                justifyContent: 'space-between',
                marginBottom:   '4px',
                gap:            '10px',
              }}
            >
              <div>
                {jurisdiction === 'state' && stateName && (
                  <div
                    style={{
                      fontSize:       '10px',
                      fontWeight:     600,
                      color:          'var(--color-teal-400)',
                      textTransform:  'uppercase',
                      letterSpacing:  '0.08em',
                      marginBottom:   '3px',
                    }}
                    aria-live="polite"
                  >
                    Showing {stateName}
                  </div>
                )}
                <h2
                  style={{
                    fontSize:   '18px',
                    fontWeight: 600,
                    color:      'var(--color-gray-900)',
                    margin:     0,
                  }}
                >
                  {siteContent.sectionCopy[jurisdiction].title}
                </h2>
                <p style={{ fontSize: '12px', color: 'var(--color-gray-500)', marginTop: '3px' }}>
                  {siteContent.sectionCopy[jurisdiction].description}
                </p>
              </div>

              {/* Ask JO section button */}
              <button
                type="button"
                onClick={() => setChatOpen(true)}
                style={{
                  display:      'inline-flex',
                  alignItems:   'center',
                  gap:          '5px',
                  background:   'transparent',
                  border:       '0.5px solid var(--color-gray-200)',
                  borderRadius: 'var(--radius-pill)',
                  padding:      '5px 12px',
                  fontSize:     '11px',
                  color:        'var(--color-gray-500)',
                  cursor:       'pointer',
                  flexShrink:   0,
                  transition:   'border-color 0.15s, color 0.15s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-teal-400)';
                  e.currentTarget.style.color       = 'var(--color-teal-400)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-gray-200)';
                  e.currentTarget.style.color       = 'var(--color-gray-500)';
                }}
              >
                <MessageCircle size={11} aria-hidden="true" />
                Ask JO
              </button>
            </div>

            {/* Guest banner */}
            {!userEmail && (
              <GuestBanner messagesRemaining={guestRemaining} />
            )}

            {/* Search + filter chips */}
            <TopicSearch value={searchQuery} onChange={setSearchQuery} />
            {activeTopicIds.length > 0 && (
              <TopicFilterChips activeTopics={activeTopicIds} />
            )}

            {/* State prompt — no state selected */}
            {jurisdiction === 'state' && !stateCode && (
              <div
                style={{
                  textAlign:  'center',
                  padding:    '48px 24px',
                  color:      'var(--color-gray-400)',
                  fontSize:   '13px',
                }}
                aria-live="polite"
              >
                <p style={{ marginBottom: '8px' }}>
                  {siteContent.stateSelectorCopy.empty}
                </p>
                <button
                  type="button"
                  onClick={() => setChatOpen(true)}
                  style={{
                    color:          'var(--color-teal-400)',
                    background:     'none',
                    border:         'none',
                    fontSize:       '13px',
                    cursor:         'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  Ask JO directly →
                </button>
              </div>
            )}

            {/* No search results */}
            {jurisdiction !== 'state' || stateCode ? (
              orderedEntries.length === 0 && searchQuery ? (
                <div
                  style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--color-gray-400)', fontSize: '13px' }}
                  aria-live="polite"
                >
                  <p style={{ marginBottom: '8px' }}>
                    No topics matched "{searchQuery}".
                  </p>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    style={{ color: 'var(--color-teal-400)', background: 'none', border: 'none', fontSize: '13px', cursor: 'pointer', textDecoration: 'underline' }}
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                <div
                  id="topics-grid"
                  role="region"
                  aria-live="polite"
                  aria-label="Rights topics"
                  style={{
                    display:             'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                    gap:                 '12px',
                  }}
                >
                  {orderedEntries.map((entry) => (
                    <TopicCard
                      key={`${entry.jurisdiction}-${entry.topicId}-${entry.stateCode ?? ''}`}
                      entry={entry}
                      definition={siteContent.topicDefinitions[entry.topicId]}
                      onAskJo={handleAskJo}
                    />
                  ))}
                </div>
              )
            ) : null}
          </section>

          {/* ── Disclaimer ─────────────────────────────────────────────────── */}
          <section
            id="disclaimer"
            aria-labelledby="disclaimer-heading"
            style={{
              background:  'var(--color-amber-50)',
              borderTop:   '0.5px solid var(--color-amber-200)',
              borderBottom:'0.5px solid var(--color-amber-200)',
              padding:     '22px 20px',
            }}
          >
            <div style={{ maxWidth: '540px', display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div
                aria-hidden="true"
                style={{
                  width:          '36px',
                  height:         '36px',
                  background:     'var(--color-amber-100)',
                  borderRadius:   '50%',
                  display:        'flex',
                  alignItems:     'center',
                  justifyContent: 'center',
                  flexShrink:     0,
                }}
              >
                <span style={{ fontSize: '18px' }}>⚠️</span>
              </div>
              <div>
                <div
                  style={{
                    display:      'inline-block',
                    background:   'var(--color-amber-100)',
                    color:        'var(--color-amber-800)',
                    fontSize:     '9px',
                    fontWeight:   600,
                    textTransform:'uppercase',
                    letterSpacing:'0.1em',
                    padding:      '3px 9px',
                    borderRadius: 'var(--radius-pill)',
                    marginBottom: '8px',
                  }}
                >
                  Educational Use Only
                </div>
                <h2
                  id="disclaimer-heading"
                  style={{
                    fontSize:   '15px',
                    fontWeight: 600,
                    color:      'var(--color-amber-900)',
                    margin:     '0 0 7px',
                  }}
                >
                  JO is not a lawyer.
                </h2>
                <p
                  style={{
                    fontSize:   '12px',
                    color:      'var(--color-amber-800)',
                    lineHeight: 1.65,
                    margin:     '0 0 12px',
                  }}
                >
                  Be In The Know provides general educational information about federal and
                  state rights. It is <strong>not legal advice</strong> and does not create an
                  attorney-client relationship. Laws change and individual situations vary, so
                  users should contact a licensed attorney or legal aid organization for advice
                  about their specific case.
                </p>
                <a
                  href="https://www.lawhelp.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display:       'inline-block',
                    background:    'var(--color-amber-800)',
                    color:         'white',
                    borderRadius:  'var(--radius-pill)',
                    padding:       '7px 16px',
                    fontSize:      '12px',
                    fontWeight:    600,
                    textDecoration:'none',
                    transition:    'background 0.15s',
                  }}
                  onMouseEnter={(e) => (e.target as HTMLElement).style.background = 'var(--color-amber-900)'}
                  onMouseLeave={(e) => (e.target as HTMLElement).style.background = 'var(--color-amber-800)'}
                >
                  Find free legal aid near you →
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </div>
          </section>

          {/* ── Footer ─────────────────────────────────────────────────────── */}
          <SiteFooter />
        </main>

        {/* ── JO Chat Panel — right-side column ──────────────────────────── */}
        <ChatPanel
          isOpen={chatOpen}
          onClose={() => setChatOpen(false)}
          jurisdiction={jurisdiction}
          stateCode={stateCode}
          stateName={stateName}
          initialTopic={initialTopic}
          userPlan={userEmail ? 'registered' : null}
          guestMessagesRemaining={guestRemaining}
          onGuestMessageSent={() => setGuestRemaining((n) => Math.max(0, n - 1))}
        />
      </div>

      {/* ── Floating Ask JO button — shown when panel is closed ─────────── */}
      {!chatOpen && (
        <ChatToggleButton onClick={() => setChatOpen(true)} />
      )}
    </>
  );
}
