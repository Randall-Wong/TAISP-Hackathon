"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useCurrentUser } from "./app-shell";
import { FaqItem } from "./dashboard";
import { api } from "@/lib/api-client";
import { YEARS, type Faq, type YearOfStudy } from "@/data/types";

type ChatResponse = { type: "faq_matches"; matches: Faq[] } | { type: "posted_to_community"; questionId: string };

type Message =
  | { id: number; from: "user"; text: string; year: YearOfStudy }
  | { id: number; from: "bot"; kind: "intro"; text: string }
  | { id: number; from: "bot"; kind: "error"; text: string }
  | { id: number; from: "bot"; kind: "matches"; matches: Faq[]; question: string; year: YearOfStudy; resolved: boolean }
  | { id: number; from: "bot"; kind: "posted"; viaFallback: boolean };

let nextId = 1;

export function ChatBot() {
  const user = useCurrentUser();
  const [year, setYear] = useState<YearOfStudy>(user.year ?? 1);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      from: "bot",
      kind: "intro",
      text: "Hi! I'm the TAISP Bot. Tell me your year and ask anything. I'll look for an answer in the FAQs, and if there isn't one, I'll post your question anonymously to the community board.",
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  async function send(question: string, askYear: YearOfStudy, postToCommunity = false) {
    setBusy(true);
    try {
      const res = await api<ChatResponse>("/api/chat", { method: "POST", body: { year: askYear, question, postToCommunity } });
      setMessages((m) => [
        ...m,
        res.type === "faq_matches"
          ? { id: nextId++, from: "bot", kind: "matches", matches: res.matches, question, year: askYear, resolved: false }
          : { id: nextId++, from: "bot", kind: "posted", viaFallback: postToCommunity },
      ]);
    } catch (e) {
      setMessages((m) => [...m, { id: nextId++, from: "bot", kind: "error", text: e instanceof Error ? e.message : "Something went wrong." }]);
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const question = input.trim();
    if (!question || busy) return;
    setMessages((m) => [...m, { id: nextId++, from: "user", text: question, year }]);
    setInput("");
    void send(question, year);
  }

  function resolve(id: number, helped: boolean) {
    const msg = messages.find((m) => m.id === id);
    setMessages((m) => m.map((x) => (x.id === id && x.from === "bot" && x.kind === "matches" ? { ...x, resolved: true } : x)));
    if (helped) {
      setMessages((m) => [...m, { id: nextId++, from: "bot", kind: "intro", text: "Glad that helped! Ask me anything else." }]);
    } else if (msg && msg.from === "bot" && msg.kind === "matches") {
      void send(msg.question, msg.year, true);
    }
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <div>
        <h1 className="text-2xl font-extrabold text-taisp-blue">Ask TAISP Bot</h1>
        <p className="text-sm text-slate-600">
          Questions posted to the community show without your name. To stop abuse, moderators can see who posted.
        </p>
      </div>

      <div className="flex h-[60vh] min-h-80 flex-col rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
          {messages.map((m) => (
            <MessageBubble key={m.id} message={m} onResolve={resolve} busy={busy} />
          ))}
          {busy && <p className="text-sm text-slate-500">TAISP Bot is thinking…</p>}
          <div ref={endRef} />
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-2 border-t border-slate-200 p-3 sm:flex-row">
          <label className="sr-only" htmlFor="chat-year">
            Year of study
          </label>
          <select
            id="chat-year"
            value={year}
            onChange={(e) => setYear(Number(e.target.value) as YearOfStudy)}
            className="rounded-lg border border-slate-300 px-2 py-2 text-sm"
          >
            {YEARS.map((y) => (
              <option key={y} value={y}>
                Year {y}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="chat-input">
            Your question
          </label>
          <input
            id="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={500}
            placeholder="e.g. How do I get to NTU from Pioneer?"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 focus:border-taisp-blue focus:outline-none focus:ring-2 focus:ring-taisp-blue/20"
          />
          <button type="submit" disabled={busy || !input.trim()} className="rounded-lg bg-taisp-blue px-4 py-2 font-semibold text-white disabled:opacity-50">
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

function MessageBubble({ message, onResolve, busy }: { message: Message; onResolve: (id: number, helped: boolean) => void; busy: boolean }) {
  if (message.from === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-taisp-blue px-4 py-2 text-white">
          <p className="text-xs text-white/60">Year {message.year}</p>
          <p>{message.text}</p>
        </div>
      </div>
    );
  }

  const bot = "max-w-[90%] rounded-2xl rounded-bl-sm bg-slate-100 px-4 py-3";

  if (message.kind === "intro" || message.kind === "error") {
    return <div className={message.kind === "error" ? `${bot} bg-red-50 text-red-700` : bot}>{message.text}</div>;
  }

  if (message.kind === "posted") {
    return (
      <div className={bot}>
        <p>
          {message.viaFallback ? "OK, " : "I couldn't find a matching FAQ, so "}I&apos;ve posted your question anonymously to the community board.
          Seniors and batchmates can answer it there.
        </p>
        <Link href="/community" className="mt-1 inline-block font-semibold text-taisp-blue underline underline-offset-2">
          View the community board
        </Link>
      </div>
    );
  }

  return (
    <div className={bot}>
      <p className="mb-2">These FAQs look related:</p>
      <div className="divide-y divide-slate-200 rounded-xl bg-white ring-1 ring-slate-200">
        {message.matches.map((f, i) => (
          <FaqItem key={f.id} faq={f} defaultOpen={i === 0} />
        ))}
      </div>
      {!message.resolved && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => onResolve(message.id, true)} disabled={busy} className="rounded-lg bg-taisp-blue px-3 py-1.5 text-sm font-semibold text-white">
            That answers it
          </button>
          <button
            onClick={() => onResolve(message.id, false)}
            disabled={busy}
            className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-taisp-blue ring-1 ring-taisp-blue"
          >
            Not quite, ask the community anonymously
          </button>
        </div>
      )}
    </div>
  );
}
