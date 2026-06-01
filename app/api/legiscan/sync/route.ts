// ─────────────────────────────────────────────────────────────────────────────
//  app/api/legiscan/sync/route.ts — Be In The Know — Just Ask JO
//  POST/GET: Weekly LegiScan sync job.
//  - Searches LegiScan for relevant bills per topic per state
//  - Detects changes via change_hash
//  - Creates/updates LegislativeSource records
//  - Creates TranslationJob records for changed bills
//
//  Triggered by: Vercel Cron (Sunday 4am) or manual POST with ADMIN_SECRET
// ─────────────────────────────────────────────────────────────────────────────

import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import LegislativeSource from '@/models/LegislativeSource';
import TranslationJob from '@/models/TranslationJob';
import {
  searchTopicBills,
  getBill,
  getLatestBillText,
  billStatusLabel,
  getTopicQueries,
  type LegiScanSearchResult,
} from '@/lib/legiscan';
import { siteContent } from '@/data/content-data';

// States to sync — start with highest-population/most-requested states
// Expand to all 50 once confirmed working
const SYNC_STATES = [
  'AZ', 'CA', 'TX', 'FL', 'NY', 'IL', 'PA', 'OH', 'GA', 'NC',
  'MI', 'NJ', 'VA', 'WA', 'AZ', 'MA', 'TN', 'IN', 'MO', 'MD',
  'WI', 'CO', 'MN', 'SC', 'AL', 'LA', 'KY', 'OR', 'OK', 'CT',
  'UT', 'IA', 'NV', 'AR', 'MS', 'KS', 'NM', 'NE', 'ID', 'WV',
  'HI', 'NH', 'ME', 'MT', 'RI', 'DE', 'SD', 'ND', 'AK', 'VT', 'WY',
];

const TOPIC_IDS = ['voting', 'expungement', 'housing', 'employment', 'police', 'supervision'];

interface SyncResult {
  state:      string;
  topicId:    string;
  newBills:   number;
  updated:    number;
  unchanged:  number;
  errors:     number;
}

export async function GET(request: NextRequest) {
  return handleSync(request);
}

export async function POST(request: NextRequest) {
  return handleSync(request);
}

async function handleSync(request: NextRequest) {
  // Validate admin secret for manual triggers
  const authHeader = request.headers.get('authorization');
  const cronHeader = request.headers.get('x-vercel-cron');

  const isAdminRequest = authHeader === `Bearer ${process.env.ADMIN_SECRET}`;
  const isCronRequest  = cronHeader === '1';

  if (!isAdminRequest && !isCronRequest) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!process.env.LEGISCAN_API_KEY) {
    return NextResponse.json(
      { error: 'LEGISCAN_API_KEY is not configured' },
      { status: 500 }
    );
  }

  await connectDB();

  const results: SyncResult[] = [];
  const errors:  string[]     = [];
  let   totalNew   = 0;
  let   totalUpdated = 0;
  let   totalJobsCreated = 0;

  // Get state name map from siteContent
  const stateNameMap = Object.fromEntries(
    siteContent.states.map((s) => [s.code, s.name])
  );

  console.log(`LegiScan sync started: ${SYNC_STATES.length} states × ${TOPIC_IDS.length} topics`);

  for (const stateCode of SYNC_STATES) {
    for (const topicId of TOPIC_IDS) {
      const result: SyncResult = {
        state:     stateCode,
        topicId,
        newBills:  0,
        updated:   0,
        unchanged: 0,
        errors:    0,
      };

      try {
        // Search LegiScan for relevant bills
        const searchResults: LegiScanSearchResult[] = await searchTopicBills(
          topicId,
          stateCode
        );

        // Limit to top 3 bills per topic/state to conserve query budget.
        // 30,000 limit / month: 300 searches + ~300 getBill + ~150 getBillText ≈ 750 queries/sync.
        for (const searchResult of searchResults.slice(0, 3)) {
          try {
            // Check if we already have this bill
            const existing = await LegislativeSource.findOne({
              billId: searchResult.bill_id,
            });

            // Skip if change_hash matches — bill hasn't changed
            if (existing && existing.changeHash === searchResult.change_hash) {
              result.unchanged++;
              continue;
            }

            // Fetch full bill detail
            const bill     = await getBill(searchResult.bill_id);
            const billText = await getLatestBillText(bill);

            const sourceData = {
              billId:         bill.bill_id,
              stateCode:      stateCode.toUpperCase(),
              topicId,
              billNumber:     bill.bill_number,
              title:          bill.title,
              status:         bill.status,
              statusLabel:    billStatusLabel(bill.status),
              lastAction:     bill.last_action ?? '',
              lastActionDate: bill.last_action_date ?? '',
              changeHash:     searchResult.change_hash,
              rawText:        billText ?? '',
              legiScanUrl:    bill.url,
              sessionId:      bill.session_id,
              syncedAt:       new Date(),
            };

            let source;

            if (!existing) {
              // New bill
              source = await LegislativeSource.create(sourceData);
              result.newBills++;
              totalNew++;
            } else {
              // Updated bill
              source = await LegislativeSource.findByIdAndUpdate(
                existing._id,
                { $set: sourceData },
                { new: true }
              );
              result.updated++;
              totalUpdated++;
            }

            // Create a translation job if we have bill text
            if (source && billText) {
              await TranslationJob.findOneAndUpdate(
                { legislativeSourceId: source._id },
                {
                  $setOnInsert: {
                    legislativeSourceId: source._id,
                    topicId,
                    stateCode: stateCode.toUpperCase(),
                    status:    'pending',
                    geminiDraft: '',
                  },
                },
                { upsert: true, new: true }
              );
              totalJobsCreated++;
            }

            // Rate limit: small delay between bill fetches
            await new Promise((resolve) => setTimeout(resolve, 300));
          } catch (billErr) {
            console.error(`Bill sync error ${searchResult.bill_id}:`, billErr);
            result.errors++;
          }
        }

        results.push(result);

        // Delay between topic queries to respect LegiScan rate limits
        await new Promise((resolve) => setTimeout(resolve, 500));
      } catch (topicErr) {
        const msg = `Sync failed: ${stateCode}/${topicId}: ${topicErr}`;
        console.error(msg);
        errors.push(msg);
        result.errors++;
        results.push(result);
      }
    }
  }

  const summary = {
    completedAt:        new Date().toISOString(),
    statesSynced:       SYNC_STATES.length,
    topicsSynced:       TOPIC_IDS.length,
    newBillsFound:      totalNew,
    billsUpdated:       totalUpdated,
    translationJobs:    totalJobsCreated,
    errors:             errors.length,
    errorDetails:       errors.slice(0, 10), // Cap error log
  };

  console.log('LegiScan sync complete:', summary);

  return NextResponse.json({ success: true, summary, results });
}
