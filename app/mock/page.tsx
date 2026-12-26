"use client";

import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type MockQuestion = {
  id: string;
  exam_type: string;
  subject: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation?: string;
};

const NEGATIVE_MARKS: Record<string, number> = {
  "Kerala PSC": 0.33,
  SSC: 0.5,
  Banking: 0.25,
};

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function MockExamPage() {
  const [selectedExam, setSelectedExam] = useState<string | null>(null);
  const [questions, setQuestions] = useState<MockQuestion[]>([]);
  const [loading, setLoading] = useState(false);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes = 600s
  const [submitted, setSubmitted] = useState(false);

  async function startMock(examType: string) {
    setSelectedExam(examType);
    setLoading(true);
    setAnswers({});
    setCurrentIdx(0);
    setSubmitted(false);
    setTimeLeft(600);

    // Fetch a larger pool, then shuffle & take 10 random questions
    const { data, error } = await supabase
      .from("mock_questions")
      .select("*")
      .eq("exam_type", examType)
      .limit(100);

    if (!error && data) {
      const randomized = shuffleArray(data as MockQuestion[]).slice(0, 10);
      setQuestions(randomized);
    } else {
      setQuestions([]);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (!selectedExam || submitted || loading || questions.length === 0) return;
    if (timeLeft <= 0) {
      setSubmitted(true);
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [selectedExam, submitted, loading, timeLeft, questions.length]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const calcResults = () => {
    let correct = 0;
    let wrong = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] !== undefined) {
        if (answers[idx] === q.correct_index) correct++;
        else wrong++;
      }
    });
    const penalty = selectedExam ? NEGATIVE_MARKS[selectedExam] || 0 : 0;
    const score = Math.max(0, Number((correct - wrong * penalty).toFixed(2)));
    return {
      correct,
      wrong,
      unanswered: questions.length - correct - wrong,
      score,
      penalty,
    };
  };

  // Screen 1: Select Exam
  if (!selectedExam) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Mini Mock Exams</h1>
          <Link
            href="/"
            className="rounded-lg bg-gray-800 px-3 py-1.5 text-sm text-gray-300 hover:bg-gray-700"
          >
            ← Home
          </Link>
        </div>
        <p className="text-sm text-gray-400">
          10 Random Questions • 10 Minutes • Real Negative Marking
        </p>

        <div className="mt-6 grid gap-4">
          {["Kerala PSC", "SSC", "Banking"].map((exam) => (
            <button
              key={exam}
              onClick={() => startMock(exam)}
              className="flex items-center justify-between rounded-xl border border-gray-700 bg-gray-900 p-5 text-left transition hover:border-blue-500"
            >
              <div>
                <h2 className="text-lg font-semibold">{exam} Mini Mock</h2>
                <p className="text-xs text-gray-400">
                  Negative marking: -{NEGATIVE_MARKS[exam]} per wrong answer
                </p>
              </div>
              <span className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white">
                Start →
              </span>
            </button>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-gray-500">
          Questions are AI-generated for practice purposes and may occasionally
          contain errors. Please verify important facts with official sources.
        </p>
      </main>
    );
  }

  // Loading / Empty state
  if (loading) {
    return (
      <p className="py-20 text-center text-gray-400">Loading mock exam...</p>
    );
  }

  if (questions.length === 0) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-gray-300">
          No mock questions found for <b>{selectedExam}</b> yet.
        </p>
        <button
          onClick={() => setSelectedExam(null)}
          className="mt-4 rounded-lg bg-gray-700 px-4 py-2 text-sm text-white"
        >
          ← Back
        </button>
      </main>
    );
  }

  // Screen 3: Results & Review
  if (submitted) {
    const res = calcResults();
    return (
      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-xl border border-gray-700 bg-gray-900 p-6 text-center">
          <h1 className="text-2xl font-bold text-white">{selectedExam} Result</h1>
          <p className="mt-2 text-4xl font-extrabold text-blue-400">
            {res.score} / {questions.length}
          </p>
          <div className="mt-4 flex justify-center gap-6 text-sm">
            <span className="text-green-400">Correct: {res.correct}</span>
            <span className="text-red-400">Wrong: {res.wrong}</span>
            <span className="text-gray-400">Skipped: {res.unanswered}</span>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            (Penalty: -{res.penalty} per wrong answer)
          </p>
          <button
            onClick={() => setSelectedExam(null)}
            className="mt-6 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Take Another Mock
          </button>
        </div>

        <div className="mt-8 space-y-4">
          <h2 className="text-lg font-semibold">Answer Review</h2>
          {questions.map((q, idx) => {
            const userAns = answers[idx];
            const isCorrect = userAns === q.correct_index;
            return (
              <div
                key={q.id}
                className="rounded-lg border border-gray-700 bg-gray-900 p-4"
              >
                <p className="font-medium text-white">
                  {idx + 1}. {q.question}
                </p>
                <p className="mt-2 text-sm text-green-400">
                  Correct: {q.options[q.correct_index]}
                </p>
                {userAns !== undefined && !isCorrect && (
                  <p className="text-sm text-red-400">
                    Your Answer: {q.options[userAns]}
                  </p>
                )}
                {q.explanation && (
                  <p className="mt-2 text-xs text-gray-400">
                    Explanation: {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </main>
    );
  }

  // Screen 2: Active Exam
  const q = questions[currentIdx];
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="flex items-center justify-between border-b border-gray-700 pb-4">
        <div>
          <span className="text-xs text-gray-400">{selectedExam}</span>
          <h2 className="text-sm font-semibold">
            Question {currentIdx + 1} of {questions.length}
          </h2>
        </div>
        <div
          className={`rounded-lg px-3 py-1 font-mono text-sm font-bold ${
            timeLeft < 60
              ? "bg-red-900 text-red-200"
              : "bg-gray-800 text-blue-300"
          }`}
        >
          ⏱ {formatTime(timeLeft)}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-gray-700 bg-gray-900 p-6">
        <p className="text-lg font-medium text-white">{q.question}</p>
        <div className="mt-5 space-y-3">
          {q.options.map((opt, i) => {
            const selected = answers[currentIdx] === i;
            return (
              <button
                key={i}
                onClick={() =>
                  setAnswers((prev) => ({ ...prev, [currentIdx]: i }))
                }
                className={`w-full rounded-lg border px-4 py-3 text-left text-sm transition ${
                  selected
                    ? "border-blue-500 bg-blue-600/20 text-white"
                    : "border-gray-700 bg-gray-800 text-gray-200 hover:border-gray-500"
                }`}
              >
                {String.fromCharCode(65 + i)}. {opt}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <button
          disabled={currentIdx === 0}
          onClick={() => setCurrentIdx((i) => i - 1)}
          className="rounded-lg bg-gray-800 px-4 py-2 text-sm text-white disabled:opacity-40"
        >
          ← Previous
        </button>

        {currentIdx < questions.length - 1 ? (
          <button
            onClick={() => setCurrentIdx((i) => i + 1)}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Next →
          </button>
        ) : (
          <button
            onClick={() => setSubmitted(true)}
            className="rounded-lg bg-green-600 px-5 py-2 text-sm font-medium text-white hover:bg-green-700"
          >
            Submit Exam
          </button>
        )}
      </div>

      <p className="mt-8 text-center text-xs text-gray-500">
        Questions are AI-generated for practice purposes. Verify important facts
        with official sources.
      </p>
    </main>
  );
}