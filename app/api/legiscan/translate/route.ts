// ─────────────────────────────────────────────────────────────────────────────
//  app/api/legiscan/translate/route.ts — Be In The Know — Just Ask JO
//  POST: Translates pending TranslationJobs using Gemini Flash.
//  Run after sync: processes pending jobs, sends to human review queue.
// ─────────────────────────────────────────────────────────────────────────────

import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import TranslationJob from '@/models/TranslationJob';
import LegislativeSource from '@/models/LegislativeSource';
import { translateBillToPlainEnglish, buildContentSummary } from '@/lib/translation';
import { billStatusLabel } from '@/lib/legiscan';
import { siteContent } from '@/data/content-data';
import type { TopicId } from '@/data/content-data';

// Translate up to N pending jobs per run to avoid timeout
const BATCH_SIZE = parseInt(process.env.TRANSLATION_BATCH_SIZE ?? '20', 10);

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  const cronHeader = request.headers.get('x-vercel-cron');

  const isAdminRequest = authHeader === `Bearer ${process.env.ADMIN_SECRET}`;
  const isCronRequest  = cronHeader === '1';

  if (!isAdminRequest && !isCronRequest) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await connectDB();

  // Fetch pending translation jobs
  const pendingJobs = await TranslationJob.find({ status: 'pending' })
    .limit(BATCH_SIZE)
    .lean();

  if (!pendingJobs.length) {
    return NextResponse.json({
      success: true,
      message: 'No pending translation jobs',
      processed: 0,
    });
  }

  const stateNameMap = Object.fromEntries(
    siteContent.states.map((s) => [s.code, s.name])
  );

  let translated = 0;
  let failed     = 0;

  for (const job of pendingJobs) {
    try {
      // Get the legislative source for this job
      const source = await LegislativeSource.findById(job.legislativeSourceId);
      if (!source || !source.rawText) {
        await TranslationJob.findByIdAndUpdate(job._id, { status: 'rejected' });
        failed++;
        continue;
      }

      const stateName = stateNameMap[source.stateCode] ?? source.stateCode;

      // Translate with Gemini Flash
      const translation = await translateBillToPlainEnglish({
        topicId:    source.topicId as TopicId,
        stateCode:  source.stateCode,
        stateName,
        bill: {
          bill_id:         source.billId,
          bill_number:     source.billNumber,
          title:           source.title,
          state:           source.stateCode,
          state_id:        0,
          session_id:      source.sessionId,
          status:          source.status,
          last_action:     source.lastAction,
          last_action_date: source.lastActionDate,
          change_hash:     source.changeHash,
          url:             source.legiScanUrl,
        },
        billText:   source.rawText,
        billStatus: billStatusLabel(source.status),
      });

      // Update translation job with Gemini output
      await TranslationJob.findByIdAndUpdate(job._id, {
        status:         'review',   // ready for human legal review
        geminiDraft:    buildContentSummary(translation),
        keyRight:       translation.keyRight,
        isLaw:          translation.isLaw,
        confidenceNote: translation.confidenceNote,
        translatedAt:   new Date(),
      });

      translated++;

      // Rate limit between Gemini calls
      await new Promise((resolve) => setTimeout(resolve, 2000));
    } catch (err) {
      console.error(`Translation failed for job ${job._id}:`, err);
      await TranslationJob.findByIdAndUpdate(job._id, { status: 'pending' });
      failed++;
    }
  }

  return NextResponse.json({
    success:    true,
    translated,
    failed,
    remaining:  await TranslationJob.countDocuments({ status: 'pending' }),
    inReview:   await TranslationJob.countDocuments({ status: 'review' }),
  });
}
