// ─────────────────────────────────────────────────────────────────────────────
//  lib/legiscan.ts — Be In The Know — Just Ask JO
//
//  LegiScan API client. Handles Pull API interactions for bill retrieval.
//  API key: register at legiscan.com/legiscan (free, 30,000 queries/month)
// ─────────────────────────────────────────────────────────────────────────────

const BASE_URL    = 'https://api.legiscan.com/';
const API_KEY     = process.env.LEGISCAN_API_KEY as string;

// ── Types ──────────────────────────────────────────────────────────────────

export interface LegiScanBill {
  bill_id:      number;
  bill_number:  string;
  title:        string;
  description?: string;
  state:        string;
  state_id:     number;
  session_id:   number;
  status:       number;
  last_action:  string;
  last_action_date: string;
  change_hash:  string;
  url:          string;
  text_url?:    string;
  research_url?: string;
  sponsors?:    Array<{ people_id: number; name: string; role: string }>;
  history?:     Array<{ date: string; action: string; chamber: string }>;
  texts?:       Array<{ doc_id: number; type: string; date: string }>;
}

export interface LegiScanSearchResult {
  bill_id:     number;
  bill_number: string;
  title:       string;
  state:       string;
  relevance:   number;
  url:         string;
  last_action: string;
  last_action_date: string;
  change_hash: string;
}

export interface LegiScanBillText {
  doc_id:    number;
  date:      string;
  type:      string;
  mime_type: string;
  doc:       string;  // base64 encoded
}

// ── Bill status codes ──────────────────────────────────────────────────────
// 1 = Introduced, 2 = Engrossed, 3 = Enrolled, 4 = Passed, 5 = Vetoed, 6 = Failed
export const BILL_STATUS: Record<number, string> = {
  1: 'Introduced',
  2: 'Engrossed',
  3: 'Enrolled',
  4: 'Passed / Signed into Law',
  5: 'Vetoed',
  6: 'Failed / Dead',
};

// ── Topic search queries ───────────────────────────────────────────────────
// Targeted keywords for each of the 6 rights topics.
// These are the terms most likely to surface relevant legislation.

// ── Default queries ────────────────────────────────────────────────────────
// Used for all states unless a STATE_TOPIC_OVERRIDES entry exists.
// Uses LegiScan search operators: ADJ (adjacent), AND, OR, NOT.
// ADJ requires words to be adjacent — most precise operator.
// OR catches terminology variations in a single query call.
//
// Budget: 50 states × 6 topics × 4 syncs/month = 1,200 queries/month.
// Plus overrides (~60) + getBill (~300) + getBillText (~160) = ~1,720 total.
// Free tier limit: 30,000/month. Usage: ~5.7%.
export const TOPIC_QUERIES: Record<string, string[]> = {
  voting: [
    'voting AND felony AND restoration',
  ],
  expungement: [
    // OR catches both expungement (most states) and expunction (TX, FL)
    'expungement OR expunction',
  ],
  housing: [
    'fair ADJ chance AND housing',
  ],
  employment: [
    // ban the box appears in bill titles consistently across all 50 states
    'ban ADJ box',
  ],
  police: [
    'police ADJ accountability',
  ],
  supervision: [
    // Two queries required — parole and probation legislation is often separate
    'parole AND conditions AND violation',
    'probation AND conditions AND violation',
  ],
};

// ── State-specific query overrides ─────────────────────────────────────────
// Replaces the default TOPIC_QUERIES entry for the given state + topic.
// Documented in full in LegiScan-Query-Reference-Guide.docx
//
// Key variations:
//   AZ — expungement is "set aside", parole is "community supervision"
//   TX — expungement is "expunction" + "nondisclosure", probation is "community supervision"
//   NH — expungement is "annulment" (unique to New Hampshire)
//   CT — expungement is "erasure"
//   WA — expungement is "vacate conviction"
//   MA — expungement is "record sealing" (very limited expungement available)
//   IL — parole is "mandatory supervised release" (MSR)
//   DE — probation is primary, limited parole
//   FL — housing query needs secondary term fallback

export const STATE_TOPIC_OVERRIDES:
  Record<string, Partial<Record<string, string[]>>> = {
  AZ: {
    expungement: ['set ADJ aside AND conviction'],
    supervision: ['community ADJ supervision AND conditions'],
  },
  NH: {
    expungement: ['annulment AND criminal AND record'],
  },
  CT: {
    expungement: ['erasure AND criminal AND record'],
  },
  WA: {
    expungement: ['vacate AND conviction'],
  },
  TX: {
    expungement: [
      'expunction AND criminal',
      'nondisclosure AND deferred ADJ adjudication',
    ],
    supervision: ['community ADJ supervision AND conditions'],
    housing: [
      'fair ADJ chance AND housing',
      'criminal ADJ record AND housing AND tenant',
    ],
  },
  MA: {
    expungement: ['sealing AND criminal AND record'],
  },
  IL: {
    supervision: [
      'parole AND conditions',
      'supervised ADJ release AND conditions',
    ],
  },
  DE: {
    supervision: ['probation AND conditions AND violation'],
  },
  FL: {
    housing: [
      'fair ADJ chance AND housing',
      'criminal ADJ record AND housing AND tenant',
    ],
  },
};

// ── Query resolver ─────────────────────────────────────────────────────────
// Returns the correct query list for any state + topic combination.
// Falls back to TOPIC_QUERIES default if no state override exists.

export function getTopicQueries(
  topicId:   string,
  stateCode: string
): string[] {
  const override = STATE_TOPIC_OVERRIDES[stateCode]?.[topicId];
  return override ?? TOPIC_QUERIES[topicId] ?? [];
}

// ── API request helper ─────────────────────────────────────────────────────

async function legiScanRequest<T>(
  operation: string,
  params: Record<string, string | number>
): Promise<T> {
  if (!API_KEY) {
    throw new Error('LEGISCAN_API_KEY is not defined in environment variables');
  }

  const url = new URL(BASE_URL);
  url.searchParams.set('key', API_KEY);
  url.searchParams.set('op', operation);

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }

  const response = await fetch(url.toString(), {
    next: { revalidate: 3600 }, // Cache for 1 hour
  });

  if (!response.ok) {
    throw new Error(`LegiScan API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();

  if (data.status !== 'OK') {
    throw new Error(`LegiScan API returned error: ${data.alert?.message ?? 'Unknown error'}`);
  }

  return data;
}

// ── API operations ─────────────────────────────────────────────────────────

/**
 * Search for bills by keyword and state.
 * Returns up to 50 results sorted by relevance.
 * Rate: recommended max 1 request per hour per query.
 */
export async function searchBills(
  query:   string,
  state:   string,
  year?:   number
): Promise<LegiScanSearchResult[]> {
  const params: Record<string, string | number> = { query, state };
  if (year) params.year = year;

  const data = await legiScanRequest<{
    searchresult: { results: LegiScanSearchResult[] }
  }>('getSearch', params);

  return data.searchresult.results ?? [];
}

/**
 * Get full bill detail by bill_id.
 * Rate: recommended max 1 request per 3 hours per bill.
 */
export async function getBill(billId: number): Promise<LegiScanBill> {
  const data = await legiScanRequest<{ bill: LegiScanBill }>(
    'getBill',
    { id: billId }
  );
  return data.bill;
}

/**
 * Get bill text as decoded string.
 * Text is base64-encoded in the LegiScan response.
 */
export async function getBillText(docId: number): Promise<string> {
  const data = await legiScanRequest<{
    text: { doc: string; mime_type: string }
  }>('getBillText', { id: docId });

  // Decode base64 bill text
  const base64 = data.text.doc;
  const decoded = Buffer.from(base64, 'base64').toString('utf-8');
  return decoded;
}

/**
 * Get list of available sessions for a state.
 */
export async function getSessionList(state: string): Promise<Array<{
  session_id: number;
  state_id: number;
  year_start: number;
  year_end: number;
  name: string;
}>> {
  const data = await legiScanRequest<{
    sessions: Array<{
      session_id: number;
      state_id: number;
      year_start: number;
      year_end: number;
      name: string;
    }>
  }>('getSessionList', { state });

  return data.sessions ?? [];
}

// ── Batch search for a topic across states ─────────────────────────────────

export interface TopicBillResult {
  topicId:    string;
  stateCode:  string;
  bills:      LegiScanSearchResult[];
}

/**
 * Search for relevant bills for a single topic in a single state.
 * Uses multiple keyword queries and deduplicates by bill_id.
 */
export async function searchTopicBills(
  topicId:   string,
  stateCode: string,
  year?:     number
): Promise<LegiScanSearchResult[]> {
  // Use the resolver — returns state-specific queries when available
  const queries = getTopicQueries(topicId, stateCode);
  if (!queries.length) return [];

  const allResults: LegiScanSearchResult[] = [];
  const seenIds = new Set<number>();

  for (const query of queries) {
    try {
      const results = await searchBills(query, stateCode, year);

      for (const result of results) {
        if (!seenIds.has(result.bill_id)) {
          seenIds.add(result.bill_id);
          allResults.push(result);
        }
      }

      // Respect LegiScan rate limits — small delay between queries
      await new Promise((resolve) => setTimeout(resolve, 200));
    } catch (err) {
      console.error(`LegiScan search failed: ${query} (${stateCode}):`, err);
    }
  }

  // Sort by relevance (higher is better) and return top 10
  return allResults
    .sort((a, b) => (b.relevance ?? 0) - (a.relevance ?? 0))
    .slice(0, 10);
}

/**
 * Get the most recent bill text for a given bill.
 * Picks the most recent text version.
 */
export async function getLatestBillText(bill: LegiScanBill): Promise<string | null> {
  if (!bill.texts?.length) return null;

  // Sort by date descending, pick most recent
  const sorted = [...bill.texts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const latestDoc = sorted[0];
  if (!latestDoc) return null;

  try {
    return await getBillText(latestDoc.doc_id);
  } catch (err) {
    console.error(`Failed to get bill text for doc_id ${latestDoc.doc_id}:`, err);
    return null;
  }
}

// ── Status helpers ─────────────────────────────────────────────────────────

export function billIsLaw(status: number): boolean {
  return status === 4; // Passed / Signed into Law
}

export function billIsDead(status: number): boolean {
  return status === 5 || status === 6; // Vetoed or Failed
}

export function billStatusLabel(status: number): string {
  return BILL_STATUS[status] ?? `Status ${status}`;
}
