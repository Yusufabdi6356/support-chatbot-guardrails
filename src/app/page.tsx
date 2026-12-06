import type { Metadata } from "next";
import { Chat } from "@/components/Chat";
import { liveEnabled } from "@/lib/live";
import { SUGGESTED } from "@/lib/suggested";
import { toSources } from "@/lib/engine";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export const dynamic = "force-dynamic";

export default function HomePage() {
  const suggested = SUGGESTED.map(({ id, question }) => ({ id, question }));
  // The first screen shows one real, cited answer from the help center instead of an empty log.
  const s = SUGGESTED[1];
  const seed = { question: s.question, text: s.answer, sources: toSources(s.uses) };
  return <Chat mode={liveEnabled() ? "live" : "demo"} suggested={suggested} seed={seed} />;
}
