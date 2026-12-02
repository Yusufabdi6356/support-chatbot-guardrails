import { Chat } from "@/components/Chat";
import { liveEnabled } from "@/lib/live";
import { SUGGESTED } from "@/lib/suggested";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const suggested = SUGGESTED.map(({ id, question }) => ({ id, question }));
  return <Chat mode={liveEnabled() ? "live" : "demo"} suggested={suggested} />;
}
