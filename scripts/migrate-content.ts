// ─────────────────────────────────────────────────────────────────────────────
//  scripts/migrate-content.ts
//
//  Reads the original content-data.js, transforms all 50 state entries,
//  merges parole + probation into supervision, and writes the output to
//  data/generated-state-entries.ts.
//
//  Run with: npm run migrate:content
// ─────────────────────────────────────────────────────────────────────────────

import fs from 'fs';
import path from 'path';

// Read the original content-data.js
const originalPath = path.resolve(process.cwd(), 'data/content-data-original.js');
const outputPath   = path.resolve(process.cwd(), 'data/generated-state-entries.ts');

if (!fs.existsSync(originalPath)) {
  console.error(`
  ERROR: data/content-data-original.js not found.
  
  To migrate:
  1. Copy your original content-data.js to data/content-data-original.js
  2. Run: npm run migrate:content
  `);
  process.exit(1);
}

// Execute the original file in a Node context to capture window.siteContent
const originalCode = fs.readFileSync(originalPath, 'utf-8');
const modifiedCode = originalCode.replace('window.siteContent', 'global.__siteContent__');
eval(modifiedCode);

const siteContent = (global as any).__siteContent__;

if (!siteContent) {
  console.error('ERROR: Could not extract siteContent from original file.');
  process.exit(1);
}

const allStates: Array<{ code: string; name: string }> = [
  { code: 'AL', name: 'Alabama' },       { code: 'AK', name: 'Alaska' },
  { code: 'AZ', name: 'Arizona' },       { code: 'AR', name: 'Arkansas' },
  { code: 'CA', name: 'California' },    { code: 'CO', name: 'Colorado' },
  { code: 'CT', name: 'Connecticut' },   { code: 'DE', name: 'Delaware' },
  { code: 'FL', name: 'Florida' },       { code: 'GA', name: 'Georgia' },
  { code: 'HI', name: 'Hawaii' },        { code: 'ID', name: 'Idaho' },
  { code: 'IL', name: 'Illinois' },      { code: 'IN', name: 'Indiana' },
  { code: 'IA', name: 'Iowa' },          { code: 'KS', name: 'Kansas' },
  { code: 'KY', name: 'Kentucky' },      { code: 'LA', name: 'Louisiana' },
  { code: 'ME', name: 'Maine' },         { code: 'MD', name: 'Maryland' },
  { code: 'MA', name: 'Massachusetts' }, { code: 'MI', name: 'Michigan' },
  { code: 'MN', name: 'Minnesota' },     { code: 'MS', name: 'Mississippi' },
  { code: 'MO', name: 'Missouri' },      { code: 'MT', name: 'Montana' },
  { code: 'NE', name: 'Nebraska' },      { code: 'NV', name: 'Nevada' },
  { code: 'NH', name: 'New Hampshire' }, { code: 'NJ', name: 'New Jersey' },
  { code: 'NM', name: 'New Mexico' },    { code: 'NY', name: 'New York' },
  { code: 'NC', name: 'North Carolina' },{ code: 'ND', name: 'North Dakota' },
  { code: 'OH', name: 'Ohio' },          { code: 'OK', name: 'Oklahoma' },
  { code: 'OR', name: 'Oregon' },        { code: 'PA', name: 'Pennsylvania' },
  { code: 'RI', name: 'Rhode Island' },  { code: 'SC', name: 'South Carolina' },
  { code: 'SD', name: 'South Dakota' },  { code: 'TN', name: 'Tennessee' },
  { code: 'TX', name: 'Texas' },         { code: 'UT', name: 'Utah' },
  { code: 'VT', name: 'Vermont' },       { code: 'VA', name: 'Virginia' },
  { code: 'WA', name: 'Washington' },    { code: 'WV', name: 'West Virginia' },
  { code: 'WI', name: 'Wisconsin' },     { code: 'WY', name: 'Wyoming' },
];

function mergeSupervision(parole: any, probation: any, stateCode: string, stateName: string) {
  const resources = [
    ...(parole?.resources || []),
    ...(probation?.resources || []).filter((r: any) =>
      !(parole?.resources || []).some((p: any) => p.url === r.url)
    ),
  ];

  const summary =
    parole?.summary && probation?.summary
      ? `${parole.summary} ${probation.summary}`
      : parole?.summary || probation?.summary || '';

  return {
    jurisdiction:  'state',
    topicId:       'supervision',
    stateCode,
    label:         'State Supervision Law',
    keywords:      `parole probation community supervision conditions violation ${stateName.toLowerCase()} ${stateCode.toLowerCase()}`,
    summary:       summary.trim(),
    resources:     resources.slice(0, 4),
    learnMoreUrl:  parole?.learnMoreUrl || probation?.learnMoreUrl,
    reviewStatus:  'reviewed',
  };
}

// Build all state entries
const stateEntries: any[] = [];
const topicOrder = ['voting', 'expungement', 'housing', 'employment', 'police'];

for (const state of allStates) {
  const stateData = siteContent.entries.filter(
    (e: any) => e.jurisdiction === 'state' && e.stateCode === state.code
  );

  // Map the 5 direct topics
  for (const topicId of topicOrder) {
    const entry = stateData.find((e: any) => e.topicId === topicId);
    if (entry) {
      stateEntries.push({
        ...entry,
        reviewStatus: 'reviewed',
      });
    }
  }

  // Merge parole + probation into supervision
  const parole    = stateData.find((e: any) => e.topicId === 'parole');
  const probation = stateData.find((e: any) => e.topicId === 'probation');
  if (parole || probation) {
    stateEntries.push(mergeSupervision(parole, probation, state.code, state.name));
  }
}

// Write TypeScript output
const output = `// ─────────────────────────────────────────────────────────────────────────────
//  data/generated-state-entries.ts
//  AUTO-GENERATED by scripts/migrate-content.ts
//  Do not edit manually. Re-run: npm run migrate:content
// ─────────────────────────────────────────────────────────────────────────────

import type { TopicEntry } from './content-data';

export const stateEntries: TopicEntry[] = ${JSON.stringify(stateEntries, null, 2)};
`;

fs.writeFileSync(outputPath, output, 'utf-8');

console.log(`
✓ Migration complete.
  States processed: ${allStates.length}
  Entries generated: ${stateEntries.length}
  Output: ${outputPath}

Next step: Add this import to data/content-data.ts:
  import { stateEntries } from './generated-state-entries';
  // Then add stateEntries to siteContent.entries:
  entries: [...federalEntries, ...stateEntries],
`);
