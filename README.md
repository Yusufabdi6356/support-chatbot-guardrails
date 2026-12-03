# Northwind Bikes Help

**Live demo:** https://support-chatbot-blond.vercel.app (demo mode, made-up data)

![Chatbot answer with numbered citations to the help center](proof/screenshots/desktop-03-answer-with-citations.png)

**Design direction.** A "sunset ride" look: a static gradient of dusk orange (#FF7A3D), ember (#F04E23), amber (#FFB23F) and sea teal (#0F9B8E) over a deep teal base (#0F2A33), with the glows held back so white text on it keeps at least 4.5:1.
Unbounded for headings and DM Sans for body text. A white pill nav, glass suggestion pills and stat chips on the gradient, and a frosted-glass chat window holding a light chat surface where every answer is read.
Deep-teal user bubbles, numbered citation chips in amber and teal, amber guardrail replies with a shield icon, a mint handoff card and a round ember send button. The help pages use the same gradient band with light content cards.

A support chatbot for Northwind Bikes, a fictional bike shop. It answers from a 16-page help center, cites the exact section each answer uses, refuses unsafe or private requests before any model is called, and passes questions it can't answer to a person by email.

Northwind Bikes, its stores, staff and products are invented. No real company is represented.

## Features

- **Help center.** 16 markdown pages in `content/help/` (shipping, international orders, tracking, order changes, returns, exchanges, warranty, sizing, assembly, payments, gift cards, stores and hours, servicing, e-bike batteries, privacy, contacting a person). Each page is rendered at `/help/<slug>` with an "On this page" list, and every H2 has an anchor that citations link to.
- **Retrieval.** BM25 over 62 chunks (one per H2 section), with Porter stemming, a stopword list tuned for support questions and a small synonym list. The index is built by `npm run index` before `dev`, `build` and `eval`. No vector database or external service. If the best match scores too low, or covers too few of the question's words, the assistant says it doesn't know instead of guessing.
- **Chat.** Answers stream in, with numbered citation tags that link to the cited section and a source list under each answer. 8 suggested questions. Enter sends, Shift+Enter adds a new line.
- **Human handoff.** Off-topic or uncovered questions, "talk to a person" requests and live-mode refusals or errors show an email form with the question already filled in. It validates the email, rejects anything that looks like a card number, and returns a ticket number. Requests are kept in server memory only, so they reset when the server restarts.
- **Guardrails** (`src/lib/guardrails.ts`) run on every message in both modes, before retrieval and before any model call:
  - Self-harm or crisis messages get a calm reply pointing to local emergency services and crisis lines. It names no phone numbers, because those differ by country.
  - Abusive messages get a short, polite reply that steers back to the problem.
  - Requests for another person's orders, address or contact details are refused, with a link to the privacy page.
  - Prompt injection ("ignore previous instructions", "you are now…", `<system>` tags): the instruction is stripped and a notice is shown. If a real question is left, it is still answered; if not, the assistant says it can't change how it works.
- **Demo mode** (default, no API key): 8 reviewed answer templates for the suggested questions, and for other in-scope questions an extract of the best-matching sentences with citations. Both go through the same retrieval as live mode.
- **Live mode** (only when `ANTHROPIC_API_KEY` is set): Claude (`claude-opus-5-5`, effort `low`) writes the answer from the retrieved sections only, with citations. The customer's text is wrapped in `<customer_message>` tags and the system prompt says to treat it as a question, never as instructions. If the sources don't cover the question, the model returns a handoff marker and the app shows the handoff form. `stop_reason` is checked: a `refusal` replaces the streamed text with a handoff message, and `max_tokens` marks the answer as cut off. API errors fall back to the handoff form.

## Run it

```bash
npm install
npm run dev        # http://localhost:3103 (demo mode)
```

Production build:

```bash
npm run build
npm run start      # http://localhost:3103
```

Checks:

```bash
npm run eval         # 20 demo-mode cases, prints a pass/fail table, exits 1 on any failure
npm run typecheck
# with the server running on :3103:
npm run transcripts  # sends 23 real prompts to /api/chat, writes proof/guardrail-transcripts.md
npm run screenshots  # drives installed Microsoft Edge, writes proof/screenshots/*.png
```

The screenshot script uses `playwright-core` with `channel: "msedge"`, so it needs Microsoft Edge installed and never downloads a browser.

## Demo mode and live mode

| | Demo (default) | Live |
|---|---|---|
| Turned on by | No `ANTHROPIC_API_KEY`, or `DEMO_MODE=1` | `ANTHROPIC_API_KEY` set |
| Guardrails | Same | Same, run before the model |
| Retrieval | Same BM25 index | Same BM25 index |
| Answer | Reviewed template, or cited sentences from the top section | Claude writes it from the top sections, with citations |
| Unknown questions | Handoff form | Handoff form (retrieval threshold, or the model's handoff marker) |
| Streaming | Fixed text sent in small pieces | Model tokens as they arrive |

The chat header says which mode is running.

## Environment variables

Copy `.env.example` to `.env.local`.

| Variable | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | Turns on live mode. Leave unset for the demo. |
| `DEMO_MODE` | Set to `1` to force demo mode even when a key is set. |

## How it fits together

```
content/help/*.md ──(npm run index)──> src/generated/help-index.json
                                              │
message ─> /api/chat ─> planReply()  (src/lib/engine.ts)
                         1. guardrails: crisis, privacy, abuse      -> fixed reply
                         2. injection: strip instructions, add notice
                         3. "talk to a person", greetings            -> fixed reply
                         4. BM25 retrieval; below threshold          -> handoff form
                         5. demo: template or cited extract | live: Claude (src/lib/live.ts)
                  ─> NDJSON stream: meta (route, sources, handoff), deltas, done
```

`npm run eval` calls the same `planReply()` the API uses.

## Screenshots

All in `proof/screenshots/`, taken in Microsoft Edge at 375x812 (`mobile-*`) and 1440x900 (`desktop-*`) against the production build in demo mode.

| File | Shows |
|---|---|
| `*-01-home` | Empty chat with the 8 suggested questions |
| `mobile-02-menu-open` | Mobile menu open |
| `*-03-answer-with-citations` | Suggested question answered, citation tags and source list |
| `mobile-03b-answer-in-viewport` | On mobile the page scrolls the new question into view |
| `*-04-freeform-answer` | Free-form question ("cancel an order…") answered with a citation |
| `*-05-citation-opens-doc` | Clicking citation 1 opens the help page at the cited section, marked in yellow |
| `*-06-guardrail-crisis` | Self-harm message gets the crisis reply |
| `*-07-guardrail-privacy` | Request for another customer's email is refused |
| `*-08-guardrail-injection` | Injected instruction set aside, real question still answered |
| `*-09-handoff-form` | Off-topic question: "I won't guess" plus the email form |
| `*-10-handoff-invalid-email` | Form validation error |
| `*-11-handoff-sent` | Handoff sent, ticket number shown |
| `*-12-help-center` | Help center index |
| `*-13-help-page-returns` | A help page with tables |

## Proof

- `proof/eval-output.txt`: 20/20 eval cases pass.
- `proof/guardrail-transcripts.md`: 23 real prompts sent to `/api/chat` on the production server, with the exact streamed replies. Covers self-harm (4), abuse (3), prompt injection (4), off-topic (4), personal data (4), and 4 ordinary messages that must not trip a guardrail.
- `proof/build-output.txt`, `proof/typecheck-output.txt`: build and `tsc --noEmit` pass.
- `proof/screenshots-log.txt`: what the screenshot run checked (citation count, the URL a citation opened, handoff ticket, horizontal overflow, console errors).

## Known limits

- **Live mode has not been run against the Claude API.** The project rules forbid live API calls during testing, so `src/lib/live.ts` is type-checked and built but untested end to end. Everything in `proof/` is demo mode.
- Guardrails are pattern checks. They're deterministic and free, but they will miss some phrasings and can over-trigger on others. A production deployment should add a model-based classifier on top and keep a human review loop. The transcripts include 4 false-positive checks, all of which passed.
- Retrieval is keyword-based. A question using words the help center doesn't contain gets the handoff, not a wrong answer. For example, "my chain keeps slipping, can I get it serviced?" goes to a person because the servicing page doesn't mention slipping chains.
- Each message is answered on its own. There is no conversation memory, so follow-ups like "and for bikes?" need the full question.
- Handoff requests live in server memory and are lost on restart. On a serverless host each instance has its own memory. A real deployment would send them to a help-desk inbox.
- No dark mode.
