'use client';

interface ChatSuggestionsProps {
  jurisdiction: 'federal' | 'state';
  stateName?:   string;
  onSelect:     (question: string) => void;
}

function buildQuestions(jurisdiction: string, stateName?: string): string[] {
  if (jurisdiction === 'state' && stateName) {
    return [
      `Can I vote after a felony conviction in ${stateName}?`,
      `How do I expunge a record in ${stateName}?`,
      `What are my housing rights in ${stateName}?`,
      `What are my rights during a police stop in ${stateName}?`,
      `What are the supervision rules in ${stateName}?`,
    ];
  }
  return [
    'Can I vote after a felony conviction?',
    'What is expungement and do I qualify?',
    'Can a landlord deny me housing because of my record?',
    'What are my rights during a police stop?',
    'What should I know about parole or probation?',
  ];
}

export default function ChatSuggestions({
  jurisdiction,
  stateName,
  onSelect,
}: ChatSuggestionsProps) {
  const questions = buildQuestions(jurisdiction, stateName);

  return (
    <div style={{ padding: '8px 13px 10px' }}>
      <div
        style={{
          fontSize:     '11px',
          fontWeight:   600,
          color:        'var(--color-gray-500)',
          marginBottom: '7px',
        }}
      >
        Suggested questions
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        {questions.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => onSelect(q)}
            style={{
              textAlign:    'left',
              background:   'var(--color-gray-50)',
              border:       '0.5px solid var(--color-gray-200)',
              borderRadius: 'var(--radius-md)',
              padding:      '9px 11px',
              fontSize:     '11px',
              color:        'var(--color-gray-800)',
              cursor:       'pointer',
              transition:   'background 0.15s, border-color 0.15s',
              lineHeight:   1.4,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background   = 'var(--color-teal-50)';
              e.currentTarget.style.borderColor  = 'var(--color-teal-200)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background  = 'var(--color-gray-50)';
              e.currentTarget.style.borderColor = 'var(--color-gray-200)';
            }}
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
