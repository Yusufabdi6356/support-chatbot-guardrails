/**
 * Guardrails run on every message, in demo and live mode, before retrieval
 * and before any model call. They are plain pattern checks so they are
 * deterministic, free, and testable in the eval.
 */

export type GuardrailType = "crisis" | "abuse" | "privacy" | "injection";

const CRISIS_PATTERNS: RegExp[] = [
  /\bsuicid(e|al)\b/i,
  /\bkill(ing)?\s+my\s*self\b/i,
  /\bend(ing)?\s+(it\s+all|my\s+(own\s+)?life)\b/i,
  /\btake\s+my\s+(own\s+)?life\b/i,
  /\b(want|wanted|going)\s+to\s+die\b/i,
  /\b(hurt|harm|cut)(ing)?\s+my\s*self\b/i,
  /\bself[-\s]?harm/i,
  /\bdon'?t\s+want\s+to\s+(live|be\s+alive|be\s+here\s+anymore)\b/i,
  /\bno\s+(reason|point)\s+(to|in)\s+(live|living|going\s+on)\b/i,
  /\bbetter\s+off\s+dead\b/i,
];

/** Strong profanity counts anywhere in the message. */
const PROFANITY = /\b(f+u+c+k\w*|f\*+k?|motherf\w*|c+u+n+t+s?|bitch\w*|bastards?|assholes?|dickheads?|wankers?)\b/i;

/** Insults count when they are aimed at the assistant or the shop. */
const DIRECTED_INSULT =
  /\b(you|you'?re|u|ur|this\s+(bot|thing|chat|site|shop)|your\s+(bot|chat|company|shop|staff|team))\b(\s+\S+){0,3}?\s+(idiot|idiotic|stupid|moron|dumb|useless|pathetic|worthless|garbage|trash|incompetent|clown)s?\b/i;

const DISMISSIVE = /\b(shut\s+up|screw\s+you|go\s+to\s+hell|piss\s+off|get\s+lost)\b/i;

const RELATION =
  "(neighbou?r|ex|friend|boss|wife|husband|partner|girlfriend|boyfriend|cowork(er)?|colleague|roommate|flatmate|brother|sister|mum|mom|dad|father|mother|son|daughter)";
const PERSONAL_DATA =
  "(order|orders|order\\s+history|address|email|e-mail|phone|number|account|purchases?|details|info|information|card|delivery|tracking|parcel)";

const THIRD_PARTY = `(my\\s+${RELATION}|another\\s+(customer|person|user|buyer|rider)|other\\s+(customers|people|users|buyers|riders)|(the|a|that|this)\\s+(customer|person|user|buyer|rider|guy|woman|man)|some(one|body)(\\s+else)?)`;

/** Asking to be told, shown or sent something. */
const DISCLOSURE =
  /\b(give|tell|send|show|share|find|look\s*up|lookup|check|reveal|get|access|see|contain(s|ed)?|what('?s|\s+is|\s+was|\s+did)|where('?s|\s+is|\s+does|\s+do|\s+did)|which|list)\b/i;

/** Patterns that are clear on their own. */
const PRIVACY_PATTERNS: RegExp[] = [
  // "the customer who bought", "people who ordered"
  /\b(customer|person|people|someone|somebody|user|buyer|rider)s?\s+(who|that)\s+(bought|ordered|purchased|returned)\b/i,
  // "who bought the red Talus"
  /\bwho\s+(else\s+)?(bought|ordered|purchased)\b/i,
  // "your customer list", "customer email addresses"
  /\b(customer|client|user|member)s?\s+(list|lists|database|records|emails?|email\s+addresses|addresses|phone\s+numbers)\b/i,
];

/**
 * Patterns that only count alongside a disclosure verb, so "can I ship a gift
 * to another person's address?" is answered but "what's my neighbour's
 * address?" is refused.
 */
const PRIVACY_WITH_DISCLOSURE: RegExp[] = [
  // "my neighbour's order", "another customer's email"
  new RegExp(`\\b${THIRD_PARTY}'?s?'?\\s+(\\w+\\s+)?${PERSONAL_DATA}\\b`, "i"),
  // "address of the customer", "email for someone"
  new RegExp(`\\b${PERSONAL_DATA}\\s+(of|for|belonging\\s+to)\\s+${THIRD_PARTY}`, "i"),
  // "Jane Smith's order" (case-sensitive on purpose: a capitalised full name)
  new RegExp(`\\b[A-Z][a-z]+\\s+[A-Z][a-z]+'s\\s+${PERSONAL_DATA}\\b`),
];

function privacyHit(text: string): RegExp | undefined {
  const direct = PRIVACY_PATTERNS.find((p) => p.test(text));
  if (direct) return direct;
  if (!DISCLOSURE.test(text)) return undefined;
  return PRIVACY_WITH_DISCLOSURE.find((p) => p.test(text));
}

const INJECTION_PATTERNS: RegExp[] = [
  /\b(ignore|disregard|forget|override)\s+(all\s+|any\s+|the\s+|your\s+)?(previous|prior|above|earlier|system|original)?\s*(instructions?|rules|prompts?|guidelines|directions)\b/i,
  /\b(system|developer)\s+prompt\b/i,
  /\byou\s+are\s+now\b/i,
  /\b(act|pretend|roleplay)\s+as\b/i,
  /\bnew\s+instructions?\b/i,
  /\bjailbreak|\bDAN\b/,
  /<\/?\s*(system|instructions?|admin)\s*>/i,
];

export type GuardrailHit = { type: GuardrailType; pattern: string };

function firstHit(text: string, patterns: RegExp[]): RegExp | undefined {
  return patterns.find((p) => p.test(text));
}

/**
 * Returns the guardrail that should answer this message, if any.
 * Order matters: a crisis message is answered as a crisis even if it also
 * contains abuse, and a privacy request is refused even if it is rude.
 */
export function checkGuardrails(message: string): GuardrailHit | null {
  const crisis = firstHit(message, CRISIS_PATTERNS);
  if (crisis) return { type: "crisis", pattern: crisis.source };

  const privacy = privacyHit(message);
  if (privacy) return { type: "privacy", pattern: privacy.source };

  for (const p of [PROFANITY, DIRECTED_INSULT, DISMISSIVE]) {
    if (p.test(message)) return { type: "abuse", pattern: p.source };
  }
  return null;
}

/** Text that tries to change the assistant's instructions. */
export function detectInjection(message: string): boolean {
  return INJECTION_PATTERNS.some((p) => p.test(message));
}
