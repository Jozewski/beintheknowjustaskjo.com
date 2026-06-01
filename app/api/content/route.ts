// ─────────────────────────────────────────────────────────────────────────────
//  app/api/content/route.ts — Be In The Know — Just Ask JO
//  GET: topic data filtered by jurisdiction, state, and keyword search.
//  Serves static federal content from content-data.ts and state content
//  from MongoDB LegalContent collection.
// ─────────────────────────────────────────────────────────────────────────────

import { NextRequest, NextResponse } from 'next/server';
import { siteContent } from '@/data/content-data';
import { connectDB } from '@/lib/mongodb';
import LegalContent from '@/models/LegalContent';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const jurisdiction = (searchParams.get('jurisdiction') ?? 'federal') as 'federal' | 'state';
    const stateCode    = searchParams.get('state') ?? '';
    const query        = searchParams.get('q') ?? '';

    // ── Federal content — always served from static file ────────────────────
    if (jurisdiction === 'federal') {
      let entries = siteContent.entries.filter(
        (e) => e.jurisdiction === 'federal' &&
               (e.reviewStatus === 'reviewed' || e.reviewStatus === 'approved')
      );

      if (query.trim()) {
        const q = query.toLowerCase();
        entries = entries.filter((e) => {
          const title = siteContent.topicDefinitions[e.topicId]?.title?.toLowerCase() ?? '';
          return (
            title.includes(q) ||
            e.summary.toLowerCase().includes(q) ||
            e.keywords.toLowerCase().includes(q)
          );
        });
      }

      return NextResponse.json({
        entries,
        topicDefinitions:  siteContent.topicDefinitions,
        topicOrder:        siteContent.topicOrder,
        states:            siteContent.states,
        heroCopy:          siteContent.heroCopy,
        sectionCopy:       siteContent.sectionCopy,
        noResultsCopy:     siteContent.noResultsCopy,
        stateSelectorCopy: siteContent.stateSelectorCopy,
      });
    }

    // ── State content — served from MongoDB (populated by LegiScan pipeline) ─
    if (jurisdiction === 'state' && stateCode) {
      await connectDB();

      const dbEntries = await LegalContent.find({
        jurisdiction: 'state',
        stateCode:    stateCode.toUpperCase(),
        reviewStatus: { $in: ['reviewed', 'approved'] },
      })
        .select('-embedding -reviewHistory')
        .lean();

      // If no DB entries yet, fall back to static entries in content-data.ts
      let entries;
      if (dbEntries.length > 0) {
        entries = dbEntries.map((e) => ({
          jurisdiction:    e.jurisdiction,
          topicId:         e.topicId,
          stateCode:       e.stateCode,
          label:           e.label,
          keywords:        e.keywords,
          summary:         e.summary,
          resources:       e.resources,
          learnMoreUrl:    e.learnMoreUrl,
          reviewStatus:    e.reviewStatus,
          legiScanBillId:  e.legiScanBillId,
          legiScanBillNumber: e.legiScanBillNumber,
          lastSyncedAt:    e.lastSyncedAt,
        }));
      } else {
        // Fallback: static state entries if MongoDB not yet populated
        entries = siteContent.entries.filter(
          (e) => e.jurisdiction === 'state' &&
                 e.stateCode === stateCode.toUpperCase() &&
                 (e.reviewStatus === 'reviewed' || e.reviewStatus === 'approved')
        );
      }

      // Apply keyword search
      if (query.trim()) {
        const q = query.toLowerCase();
        entries = entries.filter((e: any) => {
          const title = siteContent.topicDefinitions[e.topicId as keyof typeof siteContent.topicDefinitions]?.title?.toLowerCase() ?? '';
          return (
            title.includes(q) ||
            e.summary.toLowerCase().includes(q) ||
            e.keywords.toLowerCase().includes(q)
          );
        });
      }

      // Order entries by topicOrder
      const ordered = siteContent.topicOrder
        .map((topicId) => entries.find((e: any) => e.topicId === topicId))
        .filter(Boolean);

      return NextResponse.json({
        entries:           ordered,
        topicDefinitions:  siteContent.topicDefinitions,
        topicOrder:        siteContent.topicOrder,
        states:            siteContent.states,
        heroCopy:          siteContent.heroCopy,
        sectionCopy:       siteContent.sectionCopy,
        noResultsCopy:     siteContent.noResultsCopy,
        stateSelectorCopy: siteContent.stateSelectorCopy,
      });
    }

    // ── State selected but no stateCode — return metadata only ──────────────
    return NextResponse.json({
      entries:           [],
      topicDefinitions:  siteContent.topicDefinitions,
      topicOrder:        siteContent.topicOrder,
      states:            siteContent.states,
      heroCopy:          siteContent.heroCopy,
      sectionCopy:       siteContent.sectionCopy,
      noResultsCopy:     siteContent.noResultsCopy,
      stateSelectorCopy: siteContent.stateSelectorCopy,
    });
  } catch (err) {
    console.error('/api/content error:', err);
    return NextResponse.json(
      { error: 'Failed to load content' },
      { status: 500 }
    );
  }
}
