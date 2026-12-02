"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, BookOpen, LifeBuoy, RotateCcw, ShieldCheck } from "lucide-react";
import type { Route, Source } from "@/lib/engine";
import type { GuardrailType } from "@/lib/guardrails";
import type { ChatEvent } from "@/lib/protocol";
import { HandoffForm } from "./HandoffForm";
import { RichText } from "./RichText";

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

type Props = { mode: "demo" | "live"; suggested: { id: string; question: string }[] };

const MAX = 1000;

function Suggestions({ items, onPick, disabled }: { items: Props["suggested"]; onPick: (q: string) => void; disabled: boolean }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map((s) => (
        <li key={s.id}>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onPick(s.question)}
            className="w-full rounded-[var(--radius-tool)] border border-line bg-white px-3 py-2.5 text-left text-[0.95rem] transition-colors hover:border-spruce hover:bg-spruce-soft disabled:opacity-50"
          >
            {s.question}
          </button>
        </li>
      ))}
    </ul>
  );
}

function AssistantTurn({ turn }: { turn: Extract<Turn, { role: "assistant" }> }) {
  const crisis = turn.guardrail === "crisis";
  const privacy = turn.guardrail === "privacy";
  return (
    <div
      aria-busy={turn.streaming}
      className={`max-w-[44rem] rounded-[var(--radius-panel)] border p-4 ${
        crisis ? "border-calm/30 bg-calm-soft" : "border-line bg-white"
      }`}
    >
      {crisis && (
        <p className="mb-2 flex items-center gap-2 font-bold text-calm">
          <LifeBuoy aria-hidden className="h-5 w-5" /> Please reach out for support
        </p>
      )}
      {privacy && (
        <p className="mb-2 flex items-center gap-2 text-sm font-bold text-spruce">
          <ShieldCheck aria-hidden className="h-4 w-4" /> Other people&apos;s details stay private
        </p>
      )}
      {turn.notice && (
        <p className="mb-3 flex gap-2 rounded-[var(--radius-tool)] bg-signal-soft px-3 py-2 text-sm">
          <ShieldCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
          {turn.notice}
        </p>
      )}
      {turn.error ? (
        <p className="font-bold text-danger">{turn.error}</p>
      ) : (
        <div className="text-[1rem]">
          <RichText text={turn.text} sources={turn.sources} />
          {turn.streaming && <span className="caret ml-0.5" aria-hidden />}
        </div>
      )}

      {!turn.streaming && turn.sources.length > 0 && (
        <div className="mt-4 border-t border-line pt-3">
          <p className="mb-1.5 text-sm font-bold text-stone">Sources</p>
          <ol className="space-y-1">
            {turn.sources.map((s) => (
              <li key={s.id} className="flex gap-2 text-sm">
                <span className="mt-0.5 inline-flex h-[1.15rem] min-w-[1.15rem] items-center justify-center rounded-[3px] bg-signal text-[0.7rem] font-bold text-spruce">
                  {s.n}
                </span>
                <a href={s.href} className="text-spruce underline decoration-line underline-offset-2 hover:decoration-spruce">
                  {s.docTitle}: {s.heading}
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}

      {!turn.streaming && turn.handoff && <HandoffForm question={turn.question} />}
    </div>
  );
}

export function Chat({ mode, suggested }: Props) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const nextId = useRef(1);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns]);

  // On small screens the page scrolls, not the log: bring each new question into view once.
  const turnCount = turns.length;
  useEffect(() => {
    const el = logRef.current;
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
    <div className="mx-auto grid max-w-6xl gap-6 px-4 pt-6 sm:px-6 lg:grid-cols-[19rem_1fr] lg:gap-10 lg:pt-10">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <h1 className="display text-[2.1rem] font-extrabold leading-[1.02] text-spruce sm:text-[2.6rem]">
          Ask the help desk
        </h1>
        <p className="mt-3 max-w-[34ch] text-stone">
          Answers come straight from the Northwind help center, with a link to every page they use. If it isn&apos;t
          covered, you can pass the question to a person.
        </p>
        <div className="mt-7 hidden lg:block">
          <h2 className="mb-2 font-bold">Common questions</h2>
          <Suggestions items={suggested} onPick={ask} disabled={busy} />
        </div>
        <a
          href="/help"
          className="mt-5 hidden items-center gap-2 font-bold text-spruce underline decoration-signal decoration-2 underline-offset-4 lg:inline-flex"
        >
          <BookOpen aria-hidden className="h-4 w-4" /> Browse all 16 help pages
        </a>
      </aside>

      <section
        aria-label="Chat with the help desk"
        className="flex min-h-[34rem] flex-col overflow-hidden rounded-[var(--radius-panel)] border border-line bg-paper shadow-[0_1px_0_var(--color-line)] lg:h-[calc(100dvh-9.5rem)]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line bg-white px-4 py-2.5 text-sm">
          <span className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${mode === "live" ? "bg-spruce" : "bg-signal"}`} aria-hidden />
            {mode === "live" ? "Live answers written by Claude from the help center" : "Demo mode: answers built from the help center, no AI model"}
          </span>
          {!empty && (
            <button
              type="button"
              onClick={() => setTurns([])}
              disabled={busy}
              className="flex items-center gap-1 rounded-[var(--radius-tool)] px-2 py-1 text-stone hover:bg-spruce-soft hover:text-ink disabled:opacity-50"
            >
              <RotateCcw aria-hidden className="h-3.5 w-3.5" /> New chat
            </button>
          )}
        </div>

        <div ref={logRef} role="log" aria-label="Conversation" className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {empty ? (
            <div className="max-w-[40rem]">
              <p className="display text-xl font-bold text-spruce">What can we help with?</p>
              <p className="mt-1 text-stone">
                Delivery, returns, warranty, sizing, assembly, payments, servicing or store hours.
              </p>
              <div className="mt-5 lg:hidden">
                <p className="mb-2 font-bold">Common questions</p>
                <Suggestions items={suggested} onPick={ask} disabled={busy} />
              </div>
            </div>
          ) : (
            turns.map((t) =>
              t.role === "user" ? (
                <div key={t.id} data-turn="user" className="rise flex scroll-mt-24 justify-end">
                  <p className="max-w-[36rem] whitespace-pre-wrap rounded-[var(--radius-panel)] rounded-br-[3px] bg-spruce px-4 py-2.5 text-white">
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
          className="border-t border-line bg-white p-3"
        >
          <label htmlFor="chat-input" className="sr-only">
            Your question
          </label>
          <div className="flex items-end gap-2">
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
              placeholder="Type your question"
              className="max-h-40 min-h-11 flex-1 resize-none rounded-[var(--radius-tool)] border border-line bg-paper px-3 py-2.5 focus:border-spruce"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send question"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-tool)] bg-signal text-spruce transition-colors hover:bg-spruce hover:text-signal disabled:bg-line disabled:text-stone"
            >
              <ArrowUp aria-hidden className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-1.5 text-xs text-stone">
            The assistant can&apos;t see your account. Don&apos;t type card numbers or passwords.
          </p>
        </form>
      </section>
    </div>
  );
}
