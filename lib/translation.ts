// ─────────────────────────────────────────────────────────────────────────────
//  lib/translation.ts — Be In The Know — Just Ask JO
//
//  Gemini Flash translation pipeline.
//  Takes raw LegiScan bill text → plain-English summary for justice-impacted users.
//  Output goes into TranslationJob as a draft, then human legal review.
// ─────────────────────────────────────────────────────────────────────────────

import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText } from 'ai';
import type { TopicId } from '@/data/content-data';
import type { LegiScanBill } from '@/lib/legiscan';

const google = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

// ── Types ──────────────────────────────────────────────────────────────────

export interface TranslationInput {
  topicId:    TopicId;
  stateCode:  string;
  stateName:  string;
  bill:       LegiScanBill;
  billText:   string;
  billStatus: string;
}

export interface TranslationOutput {
  summary:        string;     // 3–5 sentence plain-English summary
  keyRight:       string;     // one-sentence key takeaway
  isLaw:          boolean;    // whether the bill is currently law
  confidenceNote: string;     // what reviewers should verify
  rawBillId:      number;
  rawBillNumber:  string;
  rawBillTitle:   string;
  translatedAt:   string;
}

// ── Topic-specific context blocks ──────────────────────────────────────────
// These help Gemini focus on the right angle for each topic.

const TOPIC_CONTEXT: Record<TopicId, string> = {
  voting: `Focus on: when voting rights are restored, any waiting periods, whether automatic or requires application, and re-registration requirements.`,
  expungement: `Focus on: what records are eligible, what the process is, waiting periods, what "expungement" vs "sealing" vs "set aside" means in this state, and what employment/housing benefits it provides.`,
  housing: `Focus on: what protections exist for renters with criminal records, whether landlords can do blanket bans, any required individualized assessment, and complaint processes.`,
  employment: `Focus on: when employers can ask about criminal history, what the fair chance hiring process looks like, EEOC protections, and how to file a complaint.`,
  police: `Focus on: rights during stops and searches, use of force accountability, body camera rules, and complaint processes.`,
  supervision: `Focus on: conditions of supervision, search rights, reporting requirements, travel restrictions, employment reporting, what triggers a violation, and revocation process.`,
};

// ── Translation prompt ─────────────────────────────────────────────────────

function buildTranslationPrompt(input: TranslationInput): string {
  const { topicId, stateCode, stateName, bill, billStatus } = input;
  const topicContext = TOPIC_CONTEXT[topicId] ?? '';

  return `You are a plain-English legal translator working for Be In The Know — Just Ask JO, a legal rights education platform for justice-impacted individuals. Your job is to translate raw legislative bill text into clear, accessible summaries that someone with no legal training can understand.

AUDIENCE:
People recently released from prison, on parole, on probation, or under community supervision. Many have limited legal literacy. They need to understand what a law means for their daily life, not how it works technically.

BILL INFORMATION:
- State: ${stateName} (${stateCode})
- Topic: ${topicId}
- Bill Number: ${bill.bill_number}
- Bill Title: ${bill.title}
- Current Status: ${billStatus}
- Last Action: ${bill.last_action}

TOPIC FOCUS:
${topicContext}

YOUR TASK:
Read the bill text below and produce a structured plain-English summary.

STRICT RULES:
1. Only describe what the bill text actually says. Do not interpret or speculate.
2. Use plain English — explain any legal term the moment you use it.
3. If the bill is NOT yet law (not passed/signed), clearly state that at the start.
4. Write as if explaining to someone who just got out of prison and needs to know how this affects them today.
5. Do NOT use phrases like "the bill provides" or "the legislation states" — speak directly: "If this becomes law, you can..." or "Under this law, you have the right to..."
6. Maximum 300 words for the summary.

OUTPUT FORMAT (JSON only, no markdown, no preamble):
{
  "summary": "3-5 sentence plain English summary of what this bill means for someone with a criminal record",
  "keyRight": "Single sentence: the most important right or protection this creates or removes",
  "isLaw": true or false,
  "confidenceNote": "One sentence for the human reviewer describing what should be double-checked for accuracy"
}

BILL TEXT:
${input.billText.slice(0, 6000)}

${input.billText.length > 6000 ? '[Text truncated to 6000 characters. Full text available in LegislativeSource record.]' : ''}`;
}

// ── Translation function ───────────────────────────────────────────────────

export async function translateBillToPlainEnglish(
  input: TranslationInput
): Promise<TranslationOutput> {
  const prompt = buildTranslationPrompt(input);

  const { text } = await generateText({
    model:       google('gemini-2.0-flash'),
    prompt,
    temperature: 0.1,   // Very low — we want factual, not creative
    maxOutputTokens: 800,
  });

  // Clean any markdown fences if Gemini adds them
  const cleaned = text
    .replace(/```json\n?/g, '')
    .replace(/```\n?/g, '')
    .trim();

  let parsed: {
    summary:        string;
    keyRight:       string;
    isLaw:          boolean;
    confidenceNote: string;
  };

  try {
    parsed = JSON.parse(cleaned);
  } catch {
    // If JSON parse fails, extract the summary from plain text as fallback
    console.error('Translation JSON parse failed, using fallback:', cleaned);
    parsed = {
      summary:        cleaned.slice(0, 500),
      keyRight:       'Please review this translation manually.',
      isLaw:          false,
      confidenceNote: 'JSON parsing failed — full raw output saved. Manual review required.',
    };
  }

  return {
    summary:        parsed.summary,
    keyRight:       parsed.keyRight,
    isLaw:          parsed.isLaw,
    confidenceNote: parsed.confidenceNote,
    rawBillId:      input.bill.bill_id,
    rawBillNumber:  input.bill.bill_number,
    rawBillTitle:   input.bill.title,
    translatedAt:   new Date().toISOString(),
  };
}

// ── Build LegalContent summary from translation ────────────────────────────
// Formats the Gemini output into the summary string stored in LegalContent.

export function buildContentSummary(translation: TranslationOutput): string {
  const statusNote = translation.isLaw
    ? ''
    : 'Note: This bill has not yet been signed into law. ';

  return `${statusNote}${translation.summary}`;
}

// ── Batch translation ──────────────────────────────────────────────────────

export interface BatchTranslationResult {
  success: boolean;
  output?:  TranslationOutput;
  error?:   string;
}

export async function translateBatch(
  inputs: TranslationInput[]
): Promise<BatchTranslationResult[]> {
  const results: BatchTranslationResult[] = [];

  for (const input of inputs) {
    try {
      // Rate limit: 1 translation per 2 seconds to avoid Gemini quota issues
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const output = await translateBillToPlainEnglish(input);
      results.push({ success: true, output });
    } catch (err) {
      console.error(`Translation failed for bill ${input.bill.bill_id}:`, err);
      results.push({
        success: false,
        error: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  }

  return results;
}
