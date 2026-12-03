"use client";

import { useId, useState } from "react";
import { CircleCheck, Mail } from "lucide-react";

type State = { status: "idle" | "sending" } | { status: "error"; error: string } | { status: "sent"; ticket: string; email: string };

export function HandoffForm({ question }: { question: string }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [text, setText] = useState(question);
  const [state, setState] = useState<State>({ status: "idle" });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState({ status: "sending" });
    try {
      const res = await fetch("/api/handoff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, question: text }),
      });
      const data = await res.json();
      if (!res.ok) setState({ status: "error", error: data.error ?? "Couldn't send that. Try again." });
      else setState({ status: "sent", ticket: data.ticket, email });
    } catch {
      setState({ status: "error", error: "Couldn't reach the server. Check your connection and try again." });
    }
  }

  if (state.status === "sent") {
    return (
      <div role="status" className="rise mt-3 flex gap-3 rounded-2xl border border-teal-line bg-teal-wash p-3.5 text-ink">
        <CircleCheck aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-teal-ink" />
        <p className="text-[0.95rem]">
          Sent to the support team as <strong>{state.ticket}</strong>. We&apos;ll reply to {state.email} within one
          business day, Monday to Friday.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-3 rounded-2xl border border-teal-line bg-teal-wash p-3.5 text-ink sm:p-4" noValidate>
      <p className="mb-3 flex items-center gap-2 font-bold text-teal-ink">
        <Mail aria-hidden className="h-4 w-4" />
        Ask a person
      </p>
      <label htmlFor={`${id}-email`} className="mb-1 block text-sm font-bold text-teal-ink">
        Your email
      </label>
      <input
        id={`${id}-email`}
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="mb-3 h-11 w-full rounded-xl border-2 border-teal-line bg-white px-3 text-[15px] placeholder:text-muted focus:border-teal-ink"
        placeholder="you@example.com"
      />
      <label htmlFor={`${id}-question`} className="mb-1 block text-sm font-bold text-teal-ink">
        Your question
      </label>
      <textarea
        id={`${id}-question`}
        required
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-describedby={`${id}-hint`}
        className="w-full resize-y rounded-xl border-2 border-teal-line bg-white px-3 py-2 text-[15px] focus:border-teal-ink"
      />
      <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
        Add your order number if you have one. Never include card numbers or passwords.
      </p>
      {state.status === "error" && (
        <p role="alert" className="mt-2 text-sm font-bold text-danger">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={state.status === "sending"}
        className="mt-3 h-[46px] w-full rounded-xl bg-teal-btn px-4 font-bold text-white transition-colors hover:bg-teal-btn-2 disabled:opacity-60 sm:w-auto sm:px-5"
      >
        {state.status === "sending" ? "Sending…" : "Send to support"}
      </button>
    </form>
  );
}
