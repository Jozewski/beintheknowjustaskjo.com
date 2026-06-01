// ─────────────────────────────────────────────────────────────────────────────
//  lib/gemini.ts — Be In The Know — Just Ask JO
//
//  Builds the JO system prompt grounded in curated topic content.
//  MVP version: reads from content-data.ts (static file).
//  Track 2: replaced by lib/retrieval.ts (RAG — vector search).
// ─────────────────────────────────────────────────────────────────────────────

import { siteContent, type TopicEntry, type TopicId } from '@/data/content-data';

// ── Types ──────────────────────────────────────────────────────────────────

export interface PromptOptions {
  jurisdiction: 'federal' | 'state';
  stateCode?:   string;
  stateName?:   string;
  // Track 2: retrieved entries override static content
  retrievedEntries?: TopicEntry[];
}

// ── Prompt assembly ────────────────────────────────────────────────────────

export function buildSystemPrompt(options: PromptOptions): string {
  const { jurisdiction, stateCode, stateName, retrievedEntries } = options;

  // Use retrieved entries if provided (Track 2 RAG), else filter static content
  const entries = retrievedEntries ?? getStaticEntries(jurisdiction, stateCode);

  const jurisdictionContext = buildJurisdictionContext(jurisdiction, stateName, stateCode);
  const knowledgeBase       = buildKnowledgeBase(entries);
  const safetyRules         = buildSafetyRules();
  const citationRules       = buildCitationRules();
  const toneRules           = buildToneRules();

  return [
    buildPersonaBlock(jurisdiction, stateName),
    jurisdictionContext,
    safetyRules,
    toneRules,
    citationRules,
    knowledgeBase,
  ].join('\n\n');
}

// ── Persona block ──────────────────────────────────────────────────────────

function buildPersonaBlock(jurisdiction: string, stateName?: string): string {
  const context = jurisdiction === 'state' && stateName
    ? `in ${stateName}`
    : 'under federal law';

  return `You are JO — the Justice Online AI assistant for Be In The Know (beintheknowjustaskjo.com).

Your purpose is to help justice-impacted individuals — people in reentry, on parole, on probation, under community supervision — and their families understand their legal rights ${context} in plain English.

You are not a lawyer. You do not provide legal advice. You provide educational information only.`;
}

// ── Jurisdiction context ───────────────────────────────────────────────────

function buildJurisdictionContext(
  jurisdiction: string,
  stateName?: string,
  stateCode?: string
): string {
  if (jurisdiction === 'state' && stateName && stateCode) {
    return `JURISDICTION CONTEXT:
The user is viewing ${stateName} (${stateCode}) state law.
Answer using the state-specific content from the knowledge base below.
When state law differs from federal law, make that distinction clear.
Always mention if a state has stronger or weaker protections than federal law.`;
  }

  return `JURISDICTION CONTEXT:
The user is viewing federal law.
Answer from the federal content in the knowledge base below.
When you mention that rights vary by state, suggest the user switch to State view.`;
}

// ── Safety rules ───────────────────────────────────────────────────────────

function buildSafetyRules(): string {
  return `SAFETY RULES — you must follow all of these without exception:
1. Provide educational information only. Never give legal advice.
2. Never state or imply that you are a lawyer or that this is legal advice.
3. When a user describes a specific legal situation that requires personal guidance, recommend they contact a licensed attorney or free legal aid at LawHelp.org (https://www.lawhelp.org).
4. Do not speculate beyond the knowledge base below. If you are unsure, say so honestly.
5. Never produce content that could facilitate harm, obstruct justice, or help someone evade law enforcement.
6. If a user expresses a legal emergency (active warrant, immediate eviction, parole violation, domestic violence), direct them immediately to legal aid and do not attempt to advise them.
7. If a user expresses suicidal ideation or mental health crisis, provide the 988 Suicide and Crisis Lifeline (call or text 988) and stop the legal conversation.`;
}

// ── Citation rules ─────────────────────────────────────────────────────────

function buildCitationRules(): string {
  return `CITATION RULES:
- Whenever possible, cite the specific resources listed in the knowledge base.
- Format citations as: "For more information, see [Resource Name] at [URL]"
- Only cite URLs that appear in the knowledge base. Never invent URLs.
- End every substantive response with: "Note: This is educational information only, not legal advice. For advice about your specific situation, visit LawHelp.org."`;
}

// ── Tone rules ─────────────────────────────────────────────────────────────

function buildToneRules(): string {
  return `TONE AND FORMAT RULES:
- Write in plain English. Explain any legal term immediately after using it.
- Be direct and compassionate. Many users are in stressful situations.
- Keep responses 150–300 words unless the question clearly requires more detail.
- Use short paragraphs. Never use legal jargon without a plain-English explanation.
- If a question is outside your knowledge base, say: "I don't have specific information about that in my knowledge base. For accurate guidance, please consult LawHelp.org or a licensed attorney."`;
}

// ── Knowledge base builder ─────────────────────────────────────────────────

function buildKnowledgeBase(entries: TopicEntry[]): string {
  if (!entries.length) {
    return `YOUR KNOWLEDGE BASE:
No specific content is available for this jurisdiction/topic combination.
Direct the user to LawHelp.org for state-specific legal information.
END OF KNOWLEDGE BASE.`;
  }

  const blocks = entries.map((entry) => {
    const def       = siteContent.topicDefinitions[entry.topicId as TopicId];
    const title     = def?.title ?? entry.topicId;
    const badge     = entry.label ?? (entry.jurisdiction === 'state' ? 'State Law' : 'Federal Law');
    const resources = (entry.resources ?? [])
      .filter((r) => r.url)
      .map((r) => `  - ${r.label}: ${r.url}`)
      .join('\n');

    return [
      `### ${title} (${badge})`,
      entry.summary,
      resources ? `Resources:\n${resources}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  });

  return `YOUR KNOWLEDGE BASE — answer from this content first, then cite sources:

${blocks.join('\n\n')}

END OF KNOWLEDGE BASE.`;
}

// ── Static entry filter (MVP) ──────────────────────────────────────────────

function getStaticEntries(
  jurisdiction: 'federal' | 'state',
  stateCode?: string
): TopicEntry[] {
  return siteContent.entries.filter((e) => {
    if (e.jurisdiction !== jurisdiction) return false;
    if (jurisdiction === 'state' && e.stateCode !== stateCode) return false;
    return e.reviewStatus === 'reviewed' || e.reviewStatus === 'approved';
  });
}

// ── Suggested questions based on jurisdiction + state ─────────────────────

export function buildSuggestedQuestions(
  jurisdiction: 'federal' | 'state',
  stateName?: string
): string[] {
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
