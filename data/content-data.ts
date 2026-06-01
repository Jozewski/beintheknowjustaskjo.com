// ─────────────────────────────────────────────────────────────────────────────
//  data/content-data.ts — Be In The Know — Just Ask JO
//
//  This file is the TypeScript conversion of content-data.js.
//  Key changes from the original:
//    1. Proper TypeScript types throughout
//    2. `parole` and `probation` topics merged into `supervision`
//    3. Named export `siteContent` replaces window.siteContent
//    4. LegiScan source tracking fields added to TopicEntry
//
//  Migration from content-data.js:
//    Run: npm run migrate:content
//    This reads the original JS and outputs the full TypeScript state content.
// ─────────────────────────────────────────────────────────────────────────────

// ── Types ─────────────────────────────────────────────────────────────────────

export type TopicId =
  | 'voting'
  | 'expungement'
  | 'housing'
  | 'employment'
  | 'police'
  | 'supervision';

export type ReviewStatus =
  | 'reviewed'
  | 'draft'
  | 'pending'
  | 'legal-review'
  | 'approved'
  | 'expired';

export type Jurisdiction = 'federal' | 'state';

export interface TopicResource {
  label: string;
  url?: string;
}

export interface TopicEntry {
  jurisdiction: Jurisdiction;
  topicId: TopicId;
  stateCode?: string;
  label: string;
  keywords: string;
  summary: string;
  resources: TopicResource[];
  learnMoreUrl?: string;
  reviewStatus: ReviewStatus;
  // LegiScan source tracking — populated by the translation pipeline
  legiScanBillId?: number;
  legiScanBillNumber?: string;
  lastSyncedAt?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  expiresAt?: string;
}

export interface TopicDefinition {
  title: string;
  icon: string;
  badgeVariant?: 'default' | 'supervision';
}

export interface StateMetadata {
  code: string;
  name: string;
  enabled: boolean;
  reviewStatus: ReviewStatus;
}

export interface HeroCopy {
  eyebrow: string;
  heading: string;
  description: string;
}

export interface SiteContent {
  topicOrder: TopicId[];
  topicDefinitions: Record<TopicId, TopicDefinition>;
  states: StateMetadata[];
  entries: TopicEntry[];
  heroCopy: {
    federal: HeroCopy;
    state: HeroCopy;
  };
  sectionCopy: {
    federal: { title: string; description: string };
    state:   { title: string; description: string };
  };
  noResultsCopy: {
    federal: string;
    state: string;
  };
  stateSelectorCopy: {
    label: string;
    placeholder: string;
    prompt: string;
    empty: string;
  };
}

// ── Topic definitions ─────────────────────────────────────────────────────────
// `supervision` replaces the former `parole` and `probation` separate topics.

const topicDefinitions: Record<TopicId, TopicDefinition> = {
  voting: {
    title: 'Voting Rights Restoration',
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D9E75" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  },
  expungement: {
    title: 'Expungement',
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D9E75" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6m4-6v6"/><path d="M9 6V4h6v2"/></svg>',
  },
  housing: {
    title: 'Housing Rights',
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D9E75" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
  },
  employment: {
    title: 'Employment Rights',
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D9E75" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>',
  },
  police: {
    title: 'Police Interactions',
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D9E75" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  },
  supervision: {
    title: 'Supervision — Parole, Probation & Community',
    badgeVariant: 'supervision',
    icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D9E75" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  },
};

// ── Federal entries ───────────────────────────────────────────────────────────

const federalEntries: TopicEntry[] = [
  {
    jurisdiction: 'federal',
    topicId: 'voting',
    label: 'Federal Law',
    keywords: 'voting vote rights restoration felony disenfranchisement',
    summary:
      'Federal law does not automatically restore voting rights after a felony conviction. Rights depend on your state. Understanding the federal framework is the first step to knowing when and how you can vote again.',
    resources: [
      { label: 'DOJ Voting Rights — U.S. Department of Justice', url: 'https://www.justice.gov/voting-rights' },
      { label: 'Voting Rights — USAGov', url: 'https://www.usa.gov/voting-rights' },
      { label: 'Voting Rights Restoration — Brennan Center for Justice', url: 'https://www.brennancenter.org/issues/ensure-every-american-can-vote/voting-rights-restoration' },
    ],
    learnMoreUrl: 'https://www.justice.gov/voting-rights',
    reviewStatus: 'reviewed',
  },
  {
    jurisdiction: 'federal',
    topicId: 'expungement',
    label: 'Federal Law',
    keywords: 'expungement record sealing federal conviction clear criminal history',
    summary:
      'Federal expungement options are limited compared to state law. Understanding what federal records can and cannot be cleared — and what alternatives exist — is critical to protecting your future opportunities.',
    resources: [
      { label: 'Federal Expungement & Record Sealing — CCRC', url: 'https://ccresourcecenter.org/state-restoration-profiles/federalrestoration-of-rights-pardon-expungement-sealing/' },
      { label: 'Federal Sentencing Guidelines — U.S. Sentencing Commission', url: 'https://www.ussc.gov/guidelines/2025-guidelines-manual' },
      { label: 'Clemency and Pardons — ACLU', url: 'https://www.aclu.org/issues/smart-justice/parole-and-release/clemency-and-pardons' },
    ],
    learnMoreUrl: 'https://www.justice.gov/pardon',
    reviewStatus: 'reviewed',
  },
  {
    jurisdiction: 'federal',
    topicId: 'housing',
    label: 'Federal Law',
    keywords: 'housing rights fair housing act discrimination HUD rental felony',
    summary:
      'The Fair Housing Act protects you from some forms of housing discrimination. HUD guidance limits blanket bans on renting to people with criminal records. Know your rights before you apply.',
    resources: [
      { label: 'Fair Housing Rights — HUD', url: 'https://www.hud.gov/program_offices/fair_housing_equal_opp/fair_housing_rights_and_obligations' },
      { label: 'HUD removes Fair Housing Guidance Documents — NLIHC', url: 'https://nlihc.org/resource/hud-publishes-notice-removing-fair-housing-guidance-documents' },
      { label: 'Ensure Fair Screening Practices — NLIHC', url: 'https://nlihc.org/resource/ensure-fair-screening-practices-tenants-conviction-histories' },
    ],
    learnMoreUrl: 'https://www.hud.gov/hud-partners#FairHousing',
    reviewStatus: 'reviewed',
  },
  {
    jurisdiction: 'federal',
    topicId: 'employment',
    label: 'Federal Law',
    keywords: 'employment rights job work EEOC ban the box discrimination hiring felony',
    summary:
      'Federal law through the EEOC limits how employers can use criminal records in hiring decisions. Title VII protections apply. Learn what employers can ask, when they can ask it, and what your options are if you are denied a job.',
    resources: [
      { label: 'EEOC Guidance on Criminal Records — EEOC', url: 'https://www.eeoc.gov/laws/guidance/questions-and-answers-clarify-and-provide-common-interpretation-uniform-guidelines' },
      { label: 'Reentry Employment Resources — U.S. Dept. of Labor', url: 'https://www.dol.gov/agencies/eta/reentry' },
      { label: 'Ban the Box and Fair Chance Laws — ADP Research Institute', url: 'https://sbshrs.adpinfo.com/blog/top-faqs-on-criminal-history-inquiries-ban-the-box-and-fair-chance-laws' },
    ],
    learnMoreUrl: 'https://www.eeoc.gov',
    reviewStatus: 'reviewed',
  },
  {
    jurisdiction: 'federal',
    topicId: 'police',
    label: 'Federal Law',
    keywords: 'police interactions fourth amendment search seizure miranda rights arrest stop',
    summary:
      'The Fourth and Fifth Amendments protect you during police interactions. You have the right to remain silent. You have the right to refuse searches in certain situations. Knowing these rights before an encounter can protect you.',
    resources: [
      { label: 'Stopped by Police — Your Rights (ACLU)', url: 'https://www.aclu.org/know-your-rights/stopped-by-police' },
      { label: 'Police Misconduct Laws — DOJ Civil Rights Division', url: 'https://www.justice.gov/crt/addressing-police-misconduct-laws-enforced-department-justice' },
      { label: 'Fourth Amendment — U.S. Constitution (Congress.gov)', url: 'https://constitution.congress.gov/constitution/amendment-4/' },
    ],
    learnMoreUrl: 'https://www.aclu.org/know-your-rights/stopped-by-police',
    reviewStatus: 'reviewed',
  },
  {
    // Merged from former `parole` and `probation` federal entries
    jurisdiction: 'federal',
    topicId: 'supervision',
    label: 'Supervision-Specific',
    keywords: 'parole federal supervised release probation conditions search officer rights fourth amendment violation',
    summary:
      'Federal parole was abolished in 1987. Most federal releases are now called supervised release or federal probation. Understanding your conditions, what officers can search, what triggers a violation, and how to report correctly can help you complete supervision successfully.',
    resources: [
      { label: 'Federal Supervised Release Toolkit — U.S. Sentencing Commission', url: 'https://www.ussc.gov/education/supervised-release-toolkit' },
      { label: 'Federal Probation Services — U.S. Courts', url: 'https://www.uscourts.gov/services-forms/probation-and-pretrial-services' },
      { label: 'U.S. Parole Commission — DOJ', url: 'https://www.justice.gov/uspc' },
      { label: 'Probation & Parole Rights — ACLU', url: 'https://www.aclu.org/know-your-rights/probation-and-parole' },
    ],
    learnMoreUrl: 'https://www.uscourts.gov/services-forms/probation-and-pretrial-services',
    reviewStatus: 'reviewed',
  },
];

// ── State metadata ────────────────────────────────────────────────────────────

const allStates: StateMetadata[] = [
  { code: 'AL', name: 'Alabama',        enabled: true, reviewStatus: 'reviewed' },
  { code: 'AK', name: 'Alaska',         enabled: true, reviewStatus: 'reviewed' },
  { code: 'AZ', name: 'Arizona',        enabled: true, reviewStatus: 'reviewed' },
  { code: 'AR', name: 'Arkansas',       enabled: true, reviewStatus: 'reviewed' },
  { code: 'CA', name: 'California',     enabled: true, reviewStatus: 'reviewed' },
  { code: 'CO', name: 'Colorado',       enabled: true, reviewStatus: 'reviewed' },
  { code: 'CT', name: 'Connecticut',    enabled: true, reviewStatus: 'reviewed' },
  { code: 'DE', name: 'Delaware',       enabled: true, reviewStatus: 'reviewed' },
  { code: 'FL', name: 'Florida',        enabled: true, reviewStatus: 'reviewed' },
  { code: 'GA', name: 'Georgia',        enabled: true, reviewStatus: 'reviewed' },
  { code: 'HI', name: 'Hawaii',         enabled: true, reviewStatus: 'reviewed' },
  { code: 'ID', name: 'Idaho',          enabled: true, reviewStatus: 'reviewed' },
  { code: 'IL', name: 'Illinois',       enabled: true, reviewStatus: 'reviewed' },
  { code: 'IN', name: 'Indiana',        enabled: true, reviewStatus: 'reviewed' },
  { code: 'IA', name: 'Iowa',           enabled: true, reviewStatus: 'reviewed' },
  { code: 'KS', name: 'Kansas',         enabled: true, reviewStatus: 'reviewed' },
  { code: 'KY', name: 'Kentucky',       enabled: true, reviewStatus: 'reviewed' },
  { code: 'LA', name: 'Louisiana',      enabled: true, reviewStatus: 'reviewed' },
  { code: 'ME', name: 'Maine',          enabled: true, reviewStatus: 'reviewed' },
  { code: 'MD', name: 'Maryland',       enabled: true, reviewStatus: 'reviewed' },
  { code: 'MA', name: 'Massachusetts',  enabled: true, reviewStatus: 'reviewed' },
  { code: 'MI', name: 'Michigan',       enabled: true, reviewStatus: 'reviewed' },
  { code: 'MN', name: 'Minnesota',      enabled: true, reviewStatus: 'reviewed' },
  { code: 'MS', name: 'Mississippi',    enabled: true, reviewStatus: 'reviewed' },
  { code: 'MO', name: 'Missouri',       enabled: true, reviewStatus: 'reviewed' },
  { code: 'MT', name: 'Montana',        enabled: true, reviewStatus: 'reviewed' },
  { code: 'NE', name: 'Nebraska',       enabled: true, reviewStatus: 'reviewed' },
  { code: 'NV', name: 'Nevada',         enabled: true, reviewStatus: 'reviewed' },
  { code: 'NH', name: 'New Hampshire',  enabled: true, reviewStatus: 'reviewed' },
  { code: 'NJ', name: 'New Jersey',     enabled: true, reviewStatus: 'reviewed' },
  { code: 'NM', name: 'New Mexico',     enabled: true, reviewStatus: 'reviewed' },
  { code: 'NY', name: 'New York',       enabled: true, reviewStatus: 'reviewed' },
  { code: 'NC', name: 'North Carolina', enabled: true, reviewStatus: 'reviewed' },
  { code: 'ND', name: 'North Dakota',   enabled: true, reviewStatus: 'reviewed' },
  { code: 'OH', name: 'Ohio',           enabled: true, reviewStatus: 'reviewed' },
  { code: 'OK', name: 'Oklahoma',       enabled: true, reviewStatus: 'reviewed' },
  { code: 'OR', name: 'Oregon',         enabled: true, reviewStatus: 'reviewed' },
  { code: 'PA', name: 'Pennsylvania',   enabled: true, reviewStatus: 'reviewed' },
  { code: 'RI', name: 'Rhode Island',   enabled: true, reviewStatus: 'reviewed' },
  { code: 'SC', name: 'South Carolina', enabled: true, reviewStatus: 'reviewed' },
  { code: 'SD', name: 'South Dakota',   enabled: true, reviewStatus: 'reviewed' },
  { code: 'TN', name: 'Tennessee',      enabled: true, reviewStatus: 'reviewed' },
  { code: 'TX', name: 'Texas',          enabled: true, reviewStatus: 'reviewed' },
  { code: 'UT', name: 'Utah',           enabled: true, reviewStatus: 'reviewed' },
  { code: 'VT', name: 'Vermont',        enabled: true, reviewStatus: 'reviewed' },
  { code: 'VA', name: 'Virginia',       enabled: true, reviewStatus: 'reviewed' },
  { code: 'WA', name: 'Washington',     enabled: true, reviewStatus: 'reviewed' },
  { code: 'WV', name: 'West Virginia',  enabled: true, reviewStatus: 'reviewed' },
  { code: 'WI', name: 'Wisconsin',      enabled: true, reviewStatus: 'reviewed' },
  { code: 'WY', name: 'Wyoming',        enabled: true, reviewStatus: 'reviewed' },
];

// ── State entries ─────────────────────────────────────────────────────────────
// Generated by scripts/migrate-content.ts from the original content-data.js.
// The migration script merges `parole` + `probation` into `supervision` for
// each state and outputs the full TypeScript array.
//
// To regenerate after editing content-data.js:
//   npm run migrate:content
//
// Until the migration script is run, state entries are served from the
// LegalContent MongoDB collection (populated by the LegiScan pipeline).

// NOTE: Import generated state entries after running migrate:content
// import { stateEntries } from './generated-state-entries';
// For now, state content is served from MongoDB via /api/content

// ── Site content export ───────────────────────────────────────────────────────

export const siteContent: SiteContent = {
  topicOrder: ['voting', 'expungement', 'housing', 'employment', 'police', 'supervision'],

  topicDefinitions,

  states: allStates,

  // Federal entries are always available from this file.
  // State entries are loaded from MongoDB (LegalContent collection) at runtime.
  entries: federalEntries,

  heroCopy: {
    federal: {
      eyebrow: 'Federal Rights Education',
      heading: 'Know Your Federal Rights',
      description:
        'Plain-English guides to your rights under federal law — free and always available. Whether you are in reentry, on parole, on probation, or supporting a loved one, this is your starting point.',
    },
    state: {
      eyebrow: 'State Rights Education',
      heading: 'Know Your State Rights',
      description:
        'Choose a state to explore the same six rights topics with state-specific guidance, resources, and supervision details using the same site experience.',
    },
  },

  sectionCopy: {
    federal: {
      title: 'Federal Rights Topics',
      description: 'Select a topic to explore your rights and find federal resources.',
    },
    state: {
      title: 'State Rights Topics',
      description: 'Select a topic to explore state-specific rights guidance and resources.',
    },
  },

  noResultsCopy: {
    federal: 'No federal topics matched your search. Try a different keyword.',
    state:   'No state topics matched your search. Try a different keyword.',
  },

  stateSelectorCopy: {
    label:       'Choose a state',
    placeholder: 'Select a state',
    prompt:      'Choose a state to view state-specific versions of the six topic cards.',
    empty:
      'We are still expanding state coverage. Ask JO directly for state-specific guidance.',
  },
};
