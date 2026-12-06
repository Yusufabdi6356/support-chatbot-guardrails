"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, MessageCircle, RotateCcw, ShieldCheck } from "lucide-react";
import type { Route, Source } from "@/lib/engine";
import type { GuardrailType } from "@/lib/guardrails";
import type { ChatEvent } from "@/lib/protocol";
import { HandoffForm } from "./HandoffForm";
import { RichText, citeTone } from "./RichText";

type Turn =
  | { id: number; role: "user"; text: string }
  | {
      id: number;
      role: "assistant";
      question: string;
      text: string;
      sources: Source[];
      route?: Route;
      guardrail?: GuardrailType;
      notice?: string;
      handoff: boolean;
      streaming: boolean;
      error?: string;
    };

type Props = {
  mode: "demo" | "live";
  suggested: { id: string; question: string }[];
  seed?: { question: string; text: string; sources: Source[] };
};

const MAX = 1000;

function Suggestions({ items, onPick, disabled }: { items: Props["suggested"]; onPick: (q: string) => void; disabled: boolean }) {
  return (
    <ul className="pill-row -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:gap-2.5 lg:overflow-visible lg:px-0">
      {items.map((s) => (
        <li key={s.id} className="shrink-0">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onPick(s.question)}
            className="min-h-11 whitespace-nowrap rounded-full border border-white/55 bg-base/35 px-4 text-[13px] font-bold text-white transition-colors hover:bg-base/60 disabled:opacity-60 sm:px-[18px] sm:text-sm"
          >
            {s.question}
          </button>
        </li>
      ))}
    </ul>
  );
}

const STATS = [
  { value: "16", label: "help pages it reads from" },
  { value: "Cited", label: "every answer has sources" },
  { value: "Safe", label: "guardrails on every message" },
];

function AssistantTurn({ turn }: { turn: Extract<Turn, { role: "assistant" }> }) {
  const crisis = turn.guardrail === "crisis";
  const privacy = turn.guardrail === "privacy";
  // A guardrail reply is one the guardrails wrote instead of an answer. An
  // injection notice on top of a real answer keeps the normal answer style.
  const guarded = Boolean(turn.guardrail) && !turn.notice;
  return (
    <div
      aria-busy={turn.streaming}
      className={`max-w-[44rem] rounded-[20px] rounded-bl-[6px] border p-4 sm:max-w-[88%] ${
        guarded
          ? "flex gap-3 border-guard-line bg-guard"
          : "border-line bg-white shadow-[0_8px_20px_-12px_rgb(15_61_71/0.35)]"
      }`}
    >
      {guarded && <ShieldCheck aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-guard-icon" />}
      <div className="min-w-0 flex-1">
        {crisis && <p className="mb-1.5 font-bold text-ink">Please reach out for support</p>}
        {privacy && <p className="mb-1.5 font-bold text-ink">Other people&apos;s details stay private</p>}
        {turn.notice && (
          <p className="mb-3 flex gap-2 rounded-xl border border-guard-line bg-guard px-3 py-2 text-sm text-ink">
            <ShieldCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-guard-icon" />
            {turn.notice}
          </p>
        )}
        {turn.error ? (
          <p className="font-bold text-danger">{turn.error}</p>
        ) : (
          <div className={guarded ? "text-[0.95rem]" : "text-[1rem]"}>
            <RichText text={turn.text} sources={turn.sources} />
            {turn.streaming && <span className="caret ml-0.5" aria-hidden />}
          </div>
        )}

        {!turn.streaming && turn.sources.length > 0 && (
          <div className="mt-3.5 border-t border-dashed border-line pt-3">
            <p className="sr-only">Sources</p>
            <ol className="flex flex-wrap gap-2 text-[13px]">
              {turn.sources.map((s) => {
                const tone = citeTone(s.n);
                return (
                  <li key={s.id}>
                    <a
                      href={s.href}
                      className={`inline-flex min-h-11 items-center rounded-full px-3.5 py-2 font-bold no-underline ring-1 ring-transparent transition-colors ${
                        tone === "amber"
                          ? "bg-amber-wash text-amber-ink hover:ring-amber-ink/40"
                          : "bg-teal-wash text-teal-ink hover:ring-teal-ink/40"
                      }`}
                    >
                      {s.n} · {s.docTitle}: {s.heading}
                    </a>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {!turn.streaming && turn.handoff && <HandoffForm question={turn.question} />}
      </div>
    </div>
  );
}

export function Chat({ mode, suggested, seed }: Props) {
  const [turns, setTurns] = useState<Turn[]>(() =>
    seed
      ? [
          { id: -2, role: "user", text: seed.question },
          { id: -1, role: "assistant", question: seed.question, text: seed.text, sources: seed.sources, handoff: false, streaming: false },
        ]
      : [],
  );
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const nextId = useRef(1);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns]);

  // Type the seeded answer in once, so the first screen shows the desk answering.
  useEffect(() => {
    if (!seed || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let shown = 0;
    update(-1, () => ({ text: "", streaming: true }));
    const timer = window.setInterval(() => {
      shown = Math.min(seed.text.length, shown + 6);
      update(-1, () => ({ text: seed.text.slice(0, shown), streaming: shown < seed.text.length }));
      if (shown >= seed.text.length) window.clearInterval(timer);
    }, 24);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // On small screens the page scrolls, not the log: bring each new question into view once.
  const turnCount = turns.length;
  const seededCount = useRef(turnCount);
  useEffect(() => {
    const el = logRef.current;
    if (seededCount.current >= 0) return void (seededCount.current = -1); // not on the seeded first render
    if (!el || turnCount === 0 || window.matchMedia("(min-width: 1024px)").matches) return;
    const questions = el.querySelectorAll("[data-turn='user']");
    const last = questions[questions.length - 1];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    last?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
  }, [turnCount]);

  function update(id: number, patch: (t: Extract<Turn, { role: "assistant" }>) => Partial<Turn>) {
    setTurns((all) => all.map((t) => (t.id === id && t.role === "assistant" ? ({ ...t, ...patch(t) } as Turn) : t)));
  }

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    setBusy(true);
    setInput("");
    const userId = nextId.current++;
    const id = nextId.current++;
    setTurns((all) => [
      ...all,
      { id: userId, role: "user", text: q },
      { id, role: "assistant", question: q, text: "", sources: [], handoff: false, streaming: true },
    ]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "The help desk didn't answer. Try again in a moment.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as ChatEvent;
          if (event.type === "meta")
            update(id, () => ({
              route: event.route,
              guardrail: event.guardrail,
              notice: event.notice,
              sources: event.sources,
              handoff: event.handoff,
            }));
          else if (event.type === "delta") update(id, (t) => ({ text: t.text + event.text }));
          else if (event.type === "replace")
            update(id, () => ({ text: event.text, sources: event.sources, handoff: event.handoff }));
        }
      }
      update(id, () => ({ streaming: false }));
    } catch (error) {
      update(id, () => ({
        streaming: false,
        error: error instanceof Error ? error.message : "Something went wrong. Try again.",
      }));
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  const empty = turns.length === 0;

  return (
    <div className="mx-auto grid max-w-[1240px] items-start gap-5 px-4 pt-2 sm:px-8 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-10 lg:pt-4">
      <div className="min-w-0 lg:pt-6">
        <h1 className="display text-[28px] font-extrabold leading-[1.08] sm:text-[40px] lg:text-[clamp(36px,3.6vw,54px)] lg:leading-[1.04]">
          Ride questions, answered in seconds.
        </h1>
        <p className="mt-4 hidden max-w-[470px] text-[17px] leading-relaxed text-cream sm:block lg:mt-5 lg:text-lg">
          Every answer comes straight from our help pages, with a link to the exact section. If it isn&apos;t
          covered, you can pass it to a person.
        </p>
        <p className="mb-3 mt-8 hidden text-[13px] font-bold uppercase tracking-[0.08em] text-peach lg:block">
          Popular right now
        </p>
        <div className="mt-3.5 lg:mt-0">
          <Suggestions items={suggested} onPick={ask} disabled={busy} />
        </div>
        <ul className="mt-8 hidden max-w-[520px] grid-cols-3 gap-3 lg:grid">
          {STATS.map((s) => (
            <li key={s.value} className="glass rounded-[18px] p-3.5">
              <p className="display text-[22px] font-extrabold leading-tight">{s.value}</p>
              <p className="mt-1 text-[13px] leading-snug text-cream">{s.label}</p>
            </li>
          ))}
        </ul>
        <a
          href="/help"
          className="mt-6 hidden min-h-11 items-center gap-2 rounded-full font-bold text-white underline decoration-gold decoration-2 underline-offset-[6px] hover:decoration-white lg:inline-flex"
        >
          <BookOpen aria-hidden className="h-4 w-4" /> Browse all 16 help pages
        </a>
      </div>

      <section
        aria-label="Chat with the help desk"
        className="glass flex min-h-[34rem] flex-col overflow-hidden rounded-[26px] shadow-[0_30px_70px_-30px_rgb(5_30_35/0.75)] lg:h-[calc(100dvh-7.5rem)] lg:max-h-[56rem] lg:rounded-[28px]"
      >
        <div className="flex items-center justify-between gap-3 bg-base/45 px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white" aria-hidden>
              <MessageCircle className="h-[18px] w-[18px] text-[#c2410c]" strokeWidth={2.2} />
            </span>
            <div className="min-w-0">
              <p className="font-bold leading-tight">Help desk</p>
              <p className="text-xs leading-snug text-peach">
                <span className="sm:hidden">{mode === "live" ? "Live · Claude" : "Demo · no AI model"}</span>
                <span className="hidden sm:inline">
                  {mode === "live"
                    ? "Live · answers written by Claude from the help center"
                    : "Demo mode · answers from the help center, no AI model"}
                </span>
              </p>
            </div>
          </div>
          {!empty && (
            <button
              type="button"
              onClick={() => setTurns([])}
              disabled={busy}
              className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-white/50 px-3.5 text-[13px] font-bold text-white hover:bg-white/15 disabled:opacity-60"
            >
              <RotateCcw aria-hidden className="h-3.5 w-3.5" /> New chat
            </button>
          )}
        </div>

        <div
          ref={logRef}
          role="log"
          aria-label="Conversation"
          className="flex-1 space-y-3.5 overflow-y-auto bg-surface/[0.96] p-4 text-ink sm:p-5"
        >
          {empty ? (
            <div className="max-w-[40rem] rounded-[20px] rounded-bl-[6px] border border-line bg-white p-4">
              <p className="display text-lg font-bold text-deep">What can we help with?</p>
              <p className="mt-1 text-muted">
                Delivery, returns, warranty, sizing, assembly, payments, servicing or store hours. Pick a popular
                question or type your own below.
              </p>
            </div>
          ) : (
            turns.map((t) =>
              t.role === "user" ? (
                <div key={t.id} data-turn="user" className="rise flex scroll-mt-6 justify-end">
                  <p className="max-w-[82%] whitespace-pre-wrap rounded-[20px] rounded-br-[6px] bg-deep px-4 py-3 font-medium text-white sm:max-w-[78%]">
                    {t.text}
                  </p>
                </div>
              ) : (
                <div key={t.id} className="rise">
                  <AssistantTurn turn={t} />
                </div>
              ),
            )
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="border-t border-line bg-surface/[0.96] p-3 sm:p-3.5"
        >
          <label htmlFor="chat-input" className="sr-only">
            Your question
          </label>
          <div className="flex items-end gap-2 sm:gap-2.5">
            <textarea
              id="chat-input"
              ref={inputRef}
              rows={1}
              maxLength={MAX}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  ask(input);
                }
              }}
              placeholder="Ask about orders, returns…"
              className="max-h-40 min-h-12 min-w-0 flex-1 resize-none rounded-[24px] border-2 border-line bg-white px-[18px] py-[11px] text-[15px] text-ink placeholder:text-muted focus:border-ember"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send question"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ember text-white transition-colors hover:bg-ember-2 disabled:bg-line disabled:text-muted"
            >
              <ArrowRight aria-hidden className="h-5 w-5" strokeWidth={2.4} />
            </button>
          </div>
          <p className="mt-1.5 px-1 text-xs text-muted">
            The assistant can&apos;t see your account. Don&apos;t type card numbers or passwords.
          </p>
        </form>
      </section>
    </div>
  );
}
