import Link from 'next/link';

export default function SiteFooter() {
  const topics = [
    { label: 'Voting Rights Restoration', href: '#voting' },
    { label: 'Expungement',                href: '#expungement' },
    { label: 'Housing Rights',             href: '#housing' },
    { label: 'Employment Rights',          href: '#employment' },
    { label: 'Police Interactions',        href: '#police' },
    { label: 'Supervision',                href: '#supervision' },
  ];

  const resources = [
    { label: 'LawHelp.org',               url: 'https://www.lawhelp.org' },
    { label: 'U.S. Dept. of Justice',     url: 'https://www.justice.gov' },
    { label: 'EEOC',                       url: 'https://www.eeoc.gov' },
    { label: 'HUD — Housing',             url: 'https://www.hud.gov' },
    { label: 'ACLU',                       url: 'https://www.aclu.org' },
    { label: 'Root & Rebound',            url: 'https://www.rootandrebound.org' },
  ];

  return (
    <footer
      style={{
        background:  'var(--color-gray-900)',
        padding:     '32px 24px 20px',
        marginTop:   'auto',
      }}
      aria-labelledby="footer-heading"
    >
      <h2 id="footer-heading" className="sr-only">Site footer</h2>

      {/* ── Three columns ─────────────────────────────────────────────────── */}
      <div
        style={{
          display:             'grid',
          gridTemplateColumns: '1.4fr 1fr 1fr',
          gap:                 '24px',
          marginBottom:        '24px',
        }}
      >
        {/* Column 1 — Brand */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <div
              aria-hidden="true"
              style={{
                width:          '28px',
                height:         '28px',
                background:     'var(--color-teal-400)',
                borderRadius:   '50%',
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
                flexShrink:     0,
              }}
            >
              <span style={{ fontSize: '10px', fontWeight: 600, color: 'white' }}>JO</span>
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'white', lineHeight: 1.2 }}>
                Be In The Know
              </div>
              <div style={{ fontSize: '10px', color: 'var(--color-teal-400)', fontWeight: 500 }}>
                Just Ask JO
              </div>
            </div>
          </div>
          <p style={{ fontSize: '11px', color: 'var(--color-gray-500)', lineHeight: 1.7, marginBottom: '8px' }}>
            Free federal and state rights education for justice-impacted individuals,
            families, and the organizations that support them.
          </p>
          <p style={{ fontSize: '10px', color: 'var(--color-gray-600)' }}>
            Built by Joanne Liszewski · Justice Online AI
          </p>
        </div>

        {/* Column 2 — Topics */}
        <div>
          <div
            style={{
              fontSize:       '10px',
              fontWeight:     600,
              textTransform:  'uppercase',
              letterSpacing:  '0.1em',
              color:          'white',
              marginBottom:   '10px',
            }}
          >
            Topics
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '7px' }}>
            {topics.map((t) => (
              <li key={t.href}>
                <a
                  href={t.href}
                  style={{ fontSize: '11px', color: 'var(--color-gray-500)', textDecoration: 'none' }}
                  onMouseEnter={(e) => (e.target as HTMLElement).style.color = 'var(--color-teal-400)'}
                  onMouseLeave={(e) => (e.target as HTMLElement).style.color = 'var(--color-gray-500)'}
                >
                  {t.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3 — Resources */}
        <div>
          <div
            style={{
              fontSize:       '10px',
              fontWeight:     600,
              textTransform:  'uppercase',
              letterSpacing:  '0.1em',
              color:          'white',
              marginBottom:   '10px',
            }}
          >
            Resources
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '7px' }}>
            {resources.map((r) => (
              <li key={r.url}>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: '11px', color: 'var(--color-gray-500)', textDecoration: 'none' }}
                  onMouseEnter={(e) => (e.target as HTMLElement).style.color = 'var(--color-teal-400)'}
                  onMouseLeave={(e) => (e.target as HTMLElement).style.color = 'var(--color-gray-500)'}
                >
                  {r.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── Bottom meta row ───────────────────────────────────────────────── */}
      <div
        style={{
          borderTop:     '0.5px solid var(--color-gray-800)',
          paddingTop:    '14px',
          display:       'flex',
          justifyContent:'space-between',
          alignItems:    'center',
          flexWrap:      'wrap',
          gap:           '8px',
        }}
      >
        <span style={{ fontSize: '10px', color: 'var(--color-gray-600)' }}>
          © 2026 Be In The Know · Just Ask JO · Joanne Liszewski
        </span>
        <span style={{ fontSize: '10px', color: 'var(--color-gray-600)' }}>
          Not legal advice · Educational purposes only
        </span>
      </div>

      {/* ── Responsive ────────────────────────────────────────────────────── */}
      <style>{`
        @media (max-width: 640px) {
          footer > div:first-of-type {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </footer>
  );
}
