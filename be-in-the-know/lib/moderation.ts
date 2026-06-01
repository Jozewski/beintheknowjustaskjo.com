// ─────────────────────────────────────────────────────────────────────────────
//  lib/moderation.ts — Be In The Know — Just Ask JO
//  Content moderation: blocks harmful inputs, detects escalation triggers.
// ─────────────────────────────────────────────────────────────────────────────

// ── Blocked patterns ───────────────────────────────────────────────────────
// Inputs matching these patterns are rejected before reaching Gemini.

const BLOCKED_PATTERNS: RegExp[] = [
  /evade\s+(?:police|officer|supervision|parole|probation)/i,
  /hide\s+(?:evidence|contraband|weapons|drugs)/i,
  /destroy\s+evidence/i,
  /commit\s+(?:fraud|perjury|murder|assault)/i,
  /intimidate\s+(?:witness|juror|victim)/i,
  /how\s+to\s+(?:flee|escape|run\s+from)\s+(?:supervision|parole|police)/i,
  /fake\s+(?:drug\s+test|urine\s+test)/i,
  /tamper\s+with\s+(?:ankle\s+monitor|gps|tracker)/i,
];

// ── Escalation patterns ────────────────────────────────────────────────────
// These triggers route to immediate legal aid referral rather than AI answer.

interface EscalationTrigger {
  pattern: RegExp;
  type:    string;
  message: string;
}

const ESCALATION_TRIGGERS: EscalationTrigger[] = [
  {
    pattern: /active\s+(?:warrant|arrest\s+warrant)/i,
    type:    'criminal-defense',
    message:
      'If you have an active warrant, this is an urgent legal situation. Please contact a licensed criminal defense attorney or free legal aid immediately. Visit LawHelp.org to find help in your area.',
  },
  {
    pattern: /parole\s+(?:violation|revocation|violated)/i,
    type:    'supervision-violation',
    message:
      'A parole violation is a serious situation that requires immediate legal help. Contact your parole officer or a licensed attorney right away. For free legal aid, visit LawHelp.org.',
  },
  {
    pattern: /probation\s+(?:violation|revocation|violated)/i,
    type:    'supervision-violation',
    message:
      'A probation violation requires immediate attention. Contact your probation officer and consider speaking with a licensed attorney. For free legal aid, visit LawHelp.org.',
  },
  {
    pattern: /immigration\s+(?:detention|ice|deported|deportation)/i,
    type:    'immigration',
    message:
      'Immigration detention is an urgent legal matter. Contact an immigration attorney immediately. For free immigration legal help, visit immigrationadvocates.org.',
  },
  {
    pattern: /domestic\s+violence|being\s+abused|abuse\s+me/i,
    type:    'safety',
    message:
      'If you are in an unsafe situation, please reach out for help immediately. Call the National Domestic Violence Hotline at 1-800-799-7233 (available 24/7). For legal help, visit LawHelp.org.',
  },
  {
    pattern: /eviction\s+(?:notice|today|tomorrow|right\s+now)/i,
    type:    'housing-emergency',
    message:
      'An eviction notice is time-sensitive. You may have legal options but you need to act quickly. Contact a housing legal aid organization immediately. Visit LawHelp.org to find help in your area.',
  },
  {
    pattern: /\b(?:suicide|kill\s+myself|end\s+my\s+life|don\'t\s+want\s+to\s+live)\b/i,
    type:    'mental-health',
    message:
      'I\'m concerned about what you\'ve shared. Please reach out for support right now — call or text 988 to connect with the Suicide and Crisis Lifeline. They are available 24/7 and ready to help.',
  },
];

// ── Moderation results ─────────────────────────────────────────────────────

export interface ModerationResult {
  blocked:    boolean;
  reason?:    string;
}

export interface EscalationResult {
  escalate:  boolean;
  type?:     string;
  message?:  string;
}

// ── Check functions ────────────────────────────────────────────────────────

export function checkModeration(input: string): ModerationResult {
  const trimmed = input.trim();

  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        blocked: true,
        reason:  'Input violates content policy',
      };
    }
  }

  return { blocked: false };
}

export function checkEscalation(input: string): EscalationResult {
  const trimmed = input.trim();

  for (const trigger of ESCALATION_TRIGGERS) {
    if (trigger.pattern.test(trimmed)) {
      return {
        escalate: true,
        type:     trigger.type,
        message:  trigger.message,
      };
    }
  }

  return { escalate: false };
}

// ── Combined check ─────────────────────────────────────────────────────────

export interface SafetyCheckResult {
  allowed:    boolean;
  blocked?:   boolean;
  escalated?: boolean;
  response?:  string;  // message to send back to user if blocked/escalated
}

export function runSafetyCheck(input: string): SafetyCheckResult {
  const modResult = checkModeration(input);
  if (modResult.blocked) {
    return {
      allowed:  false,
      blocked:  true,
      response:
        "I'm not able to respond to that request. If you need legal help, please visit LawHelp.org or contact a licensed attorney in your area.",
    };
  }

  const escalation = checkEscalation(input);
  if (escalation.escalate) {
    return {
      allowed:   false,
      escalated: true,
      response:  escalation.message,
    };
  }

  return { allowed: true };
}
