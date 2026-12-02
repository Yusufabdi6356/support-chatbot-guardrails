import { createHandoff } from "@/lib/handoff-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: { email?: unknown; question?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send JSON with email and question fields." }, { status: 400 });
  }
  const result = createHandoff(body.email, body.question);
  if (!result.ok) return Response.json({ error: result.error }, { status: 400 });
  return Response.json({ ticket: result.ticket });
}
