"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api-client";
import { YEARS, type YearOfStudy } from "@/data/types";

type Answer = { id: string; text: string; createdAt: string; answeredByYou: boolean };
type Question = { id: string; year: YearOfStudy; text: string; createdAt: string; askedByYou: boolean; answers: Answer[] };

const dateFormat = new Intl.DateTimeFormat("en-SG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export function CommunityBoard() {
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [filter, setFilter] = useState<YearOfStudy | "all">("all");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api<{ questions: Question[] }>("/api/community/questions")
      .then((d) => setQuestions(d.questions))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  const shown = questions?.filter((q) => filter === "all" || q.year === filter) ?? [];

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-taisp-blue">Community board</h1>
        <p className="text-sm text-slate-600">
          Anonymous questions from TAISP scholars. Answers are anonymous too. To stop abuse, moderators can see who posted.
          Have a question?{" "}
          <Link href="/ask" className="font-semibold text-taisp-blue underline">
            Ask the TAISP Bot
          </Link>
          .
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by year">
        {(["all", ...YEARS] as const).map((y) => (
          <button
            key={y}
            onClick={() => setFilter(y)}
            aria-pressed={filter === y}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${filter === y ? "bg-taisp-blue text-white" : "bg-white text-taisp-blue ring-1 ring-slate-200"}`}
          >
            {y === "all" ? "All years" : `Year ${y}`}
          </button>
        ))}
      </div>

      {error && <p className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>}
      {!questions && !error && <p className="text-slate-500">Loading questions…</p>}
      {questions && shown.length === 0 && <p className="rounded-xl bg-white p-6 text-center text-slate-600 ring-1 ring-slate-200">No questions yet.</p>}

      <ul className="space-y-4">
        {shown.map((q) => (
          <QuestionCard key={q.id} question={q} onAnswered={load} />
        ))}
      </ul>
    </div>
  );
}

function QuestionCard({ question, onAnswered }: { question: Question; onAnswered: () => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await api(`/api/community/questions/${question.id}/answers`, { method: "POST", body: { text } });
      setText("");
      onAnswered();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't post your answer.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className="rounded bg-taisp-gold-soft px-2 py-0.5 font-semibold text-taisp-blue-dark">Anonymous · Year {question.year}</span>
        <time dateTime={question.createdAt}>{dateFormat.format(new Date(question.createdAt))}</time>
        {question.askedByYou && <span className="rounded bg-slate-100 px-2 py-0.5">You asked this</span>}
      </div>
      <p className="font-semibold">{question.text}</p>

      {question.answers.length > 0 && (
        <ul className="mt-3 space-y-2 border-l-2 border-taisp-gold pl-4">
          {question.answers.map((a) => (
            <li key={a.id} className="text-sm">
              <p className="text-slate-800">{a.text}</p>
              <p className="text-xs text-slate-500">
                Anonymous · {dateFormat.format(new Date(a.createdAt))}
                {a.answeredByYou && " · your answer"}
              </p>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={submit} className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor={`answer-${question.id}`}>
          Your answer
        </label>
        <input
          id={`answer-${question.id}`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={1000}
          placeholder="Answer anonymously…"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-taisp-blue focus:outline-none focus:ring-2 focus:ring-taisp-blue/20"
        />
        <button type="submit" disabled={busy || !text.trim()} className="rounded-lg bg-taisp-blue px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {busy ? "Posting…" : "Answer"}
        </button>
      </form>
      {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
    </li>
  );
}
