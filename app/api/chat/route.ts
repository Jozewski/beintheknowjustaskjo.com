// ─────────────────────────────────────────────────────────────────────────────
//  app/api/chat/route.ts — Be In The Know — Just Ask JO
//  POST: Gemini 2.0 Flash streaming proxy.
//  Includes: auth check, guest limit, moderation, system prompt, eval logging.
// ─────────────────────────────────────────────────────────────────────────────

import { NextRequest } from 'next/server';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { streamText, convertToModelMessages } from 'ai';
import { getAuthUser } from '@/lib/auth';
import { getGuestToken, generateGuestToken, isGuestAtLimit, GUEST_COOKIE_OPTIONS } from '@/lib/guestLimit';
import { buildSystemPrompt, buildSuggestedQuestions } from '@/lib/gemini';
import { runSafetyCheck } from '@/lib/moderation';
import { connectDB } from '@/lib/mongodb';
import ChatSession from '@/models/ChatSession';
import ChatMessage from '@/models/ChatMessage';
import { siteContent } from '@/data/content-data';

// Vercel Pro: 60-second function timeout for streaming
export const maxDuration = 60;

const google = createGoogleGenerativeAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    const body = await request.json();
    const {
      messages    = [],
      jurisdiction = 'federal',
      stateCode,
      sessionId,
    } = body;

    // ── Auth check ───────────────────────────────────────────────────────────
    const user        = await getAuthUser();
    let   guestToken  = await getGuestToken();
    let   isNewGuest  = false;

    if (!user) {
      if (!guestToken) {
        guestToken = generateGuestToken();
        isNewGuest = true;
      }

      const atLimit = await isGuestAtLimit(guestToken);
      if (atLimit) {
        return new Response(
          JSON.stringify({
            error:   'guest_limit_reached',
            message: `You have reached your daily limit of ${process.env.GUEST_DAILY_LIMIT ?? 5} guest questions. Sign up for free to continue.`,
          }),
          {
            status:  429,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }
    }

    // ── Moderation ───────────────────────────────────────────────────────────
    const lastUserMessage = messages[messages.length - 1]?.content ?? '';
    const safetyCheck     = runSafetyCheck(lastUserMessage);

    if (!safetyCheck.allowed) {
      // Return the escalation or block message as a streaming-compatible response
      // so the ChatPanel handles it consistently
      return new Response(
        JSON.stringify({
          error:    safetyCheck.blocked ? 'content_blocked' : 'escalated',
          message:  safetyCheck.response,
          escalated: safetyCheck.escalated ?? false,
        }),
        {
          status:  200,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    // ── System prompt ────────────────────────────────────────────────────────
    const stateName = stateCode
      ? siteContent.states.find((s) => s.code === stateCode)?.name
      : undefined;

    const systemPrompt = buildSystemPrompt({
      jurisdiction: jurisdiction as 'federal' | 'state',
      stateCode,
      stateName,
    });

    // ── Stream from Gemini ───────────────────────────────────────────────────
    const result = streamText({
      model:    google('gemini-2.0-flash'),
      system:   systemPrompt,
      messages: await convertToModelMessages(messages),
      temperature: 0.2,
      maxOutputTokens: 600,
      onFinish: async ({ text }) => {
        try {
          await connectDB();
          const responseTimeMs = Date.now() - startTime;

          // Confidence heuristic for eval logging
          const citesSource = /lawhelp\.org|vote\.gov|eeoc\.gov|hud\.gov|justice\.gov|aclu\.org/i.test(text);
          const refersToAid = /legal aid|attorney|lawyer|consult/i.test(text);
          const confidence: 'high' | 'medium' | 'low' =
            citesSource ? 'high' : refersToAid ? 'medium' : 'low';

          // Extract cited URLs
          const citations = [...text.matchAll(/https?:\/\/[^\s)>]+/g)].map((m) => m[0]);

          // Create or update session
          let activeSessionId = sessionId;
          if (!activeSessionId) {
            const session = await ChatSession.create({
              userId:       user?.userId,
              guestToken:   guestToken ?? undefined,
              jurisdiction: jurisdiction as 'federal' | 'state',
              stateCode:    stateCode ?? undefined,
            });
            activeSessionId = session._id.toString();
          }

          // Save both messages
          await ChatMessage.insertMany([
            {
              sessionId: activeSessionId,
              role:      'user',
              content:   lastUserMessage,
            },
            {
              sessionId:      activeSessionId,
              role:           'assistant',
              content:        text,
              citations,
              confidence,
              responseTimeMs,
            },
          ]);
        } catch (saveErr) {
          // Non-fatal — streaming already completed successfully
          console.error('Failed to save chat messages:', saveErr);
        }
      },
    });

    const response = result.toTextStreamResponse();

    // Set guest cookie if this is a new guest
    if (isNewGuest && guestToken) {
      response.headers.set(
        'Set-Cookie',
        `${GUEST_COOKIE_OPTIONS.name}=${guestToken}; Path=${GUEST_COOKIE_OPTIONS.path}; Max-Age=${GUEST_COOKIE_OPTIONS.maxAge}; HttpOnly; SameSite=Lax${GUEST_COOKIE_OPTIONS.secure ? '; Secure' : ''}`
      );
    }

    return response;
  } catch (err) {
    console.error('/api/chat error:', err);
    return new Response(
      JSON.stringify({
        error:   'server_error',
        message: 'Something went wrong. Please try again, or visit LawHelp.org for direct legal help.',
      }),
      {
        status:  500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
