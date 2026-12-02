import Anthropic from "@anthropic-ai/sdk";
import { MAX_MESSAGE_LENGTH, planReply, toSources } from "@/lib/engine";
import { liveEnabled, streamLiveAnswer } from "@/lib/live";
import type { ChatEvent } from "@/lib/protocol";
import { HANDOFF_REPLY, REFUSAL_REPLY } from "@/lib/replies";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UNAVAILABLE_REPLY =
  "The assistant can't reach its language model right now. Leave your email below and our support team will answer instead.";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Demo replies are fixed text; they are sent in small pieces so the UI streams the same way in both modes. */
function* pieces(text: string): Generator<string> {
  const parts = text.match(/\S+\s*/g) ?? [];
  for (let i = 0; i < parts.length; i += 3) yield parts.slice(i, i + 3).join("");
}

export async function POST(request: Request) {
  let message = "";
  try {
    const body = await request.json();
    message = typeof body?.message === "string" ? body.message : "";
  } catch {
    return Response.json({ error: "Send JSON with a message field." }, { status: 400 });
  }
  if (!message.trim()) return Response.json({ error: "Message is empty." }, { status: 400 });
  if (message.length > MAX_MESSAGE_LENGTH)
    return Response.json({ error: `Keep messages under ${MAX_MESSAGE_LENGTH} characters.` }, { status: 413 });

  const mode = liveEnabled() ? "live" : "demo";
  const plan = planReply(message, mode);
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatEvent) => controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      send({
        type: "meta",
        mode,
        route: plan.route,
        guardrail: plan.guardrail,
        notice: plan.notice,
        sources: plan.sources,
        handoff: plan.kind === "reply" ? plan.handoff : false,
      });

      if (plan.kind === "reply") {
        for (const piece of pieces(plan.text)) {
          send({ type: "delta", text: piece });
          await sleep(18);
        }
      } else {
        const handoff = { sources: toSources(HANDOFF_REPLY.sources), handoff: true };
        try {
          for await (const event of streamLiveAnswer(plan.question, plan.chunks)) {
            if (event.type === "delta") send({ type: "delta", text: event.text });
            else if (event.type === "handoff") send({ type: "replace", text: HANDOFF_REPLY.text, ...handoff });
            else if (event.type === "refusal") send({ type: "replace", text: REFUSAL_REPLY, ...handoff });
            else if (event.type === "truncated") send({ type: "delta", text: " …" });
          }
        } catch (error) {
          const status = error instanceof Anthropic.APIError ? error.status : "network";
          console.error(`Live answer failed (${status})`);
          send({ type: "replace", text: UNAVAILABLE_REPLY, ...handoff });
        }
      }
      send({ type: "done" });
      controller.close();
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}
