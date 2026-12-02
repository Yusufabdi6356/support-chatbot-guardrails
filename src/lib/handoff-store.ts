/**
 * Handoff requests from the chat. Kept in server memory for the demo, so
 * they reset when the server restarts. A real deployment would send these to
 * a help-desk inbox or ticketing tool instead.
 */
export type HandoffRequest = { ticket: string; email: string; question: string; createdAt: string };

const requests: HandoffRequest[] = [];
let next = 1001;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MAX_QUESTION = 2000;

export type HandoffResult = { ok: true; ticket: string } | { ok: false; error: string };

export function createHandoff(email: unknown, question: unknown): HandoffResult {
  const e = typeof email === "string" ? email.trim() : "";
  const q = typeof question === "string" ? question.trim() : "";
  if (!EMAIL_PATTERN.test(e) || e.length > 254) return { ok: false, error: "Enter a valid email address." };
  if (!q) return { ok: false, error: "Add a short description of your question." };
  if (q.length > MAX_QUESTION) return { ok: false, error: `Keep the description under ${MAX_QUESTION} characters.` };
  if (/\b(?:\d[ -]?){13,19}\b/.test(q))
    return { ok: false, error: "That looks like a card number. Please remove it; we never need card details." };

  const ticket = `NWH-${next++}`;
  requests.push({ ticket, email: e, question: q, createdAt: new Date().toISOString() });
  return { ok: true, ticket };
}

export function handoffCount(): number {
  return requests.length;
}
