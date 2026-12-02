import type { GuardrailType } from "./guardrails";
import type { Route, Source } from "./engine";

/** One JSON object per line in the /api/chat response stream. */
export type ChatEvent =
  | {
      type: "meta";
      mode: "demo" | "live";
      route: Route;
      guardrail?: GuardrailType;
      notice?: string;
      sources: Source[];
      handoff: boolean;
    }
  | { type: "delta"; text: string }
  /** Replaces everything streamed so far (live-mode handoff, refusal or error). */
  | { type: "replace"; text: string; sources: Source[]; handoff: boolean }
  | { type: "done" };
