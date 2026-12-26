"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string | null;
  category: string;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function DailyQuizPage() {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const savedStreak = Number(localStorage.getItem("exampulse_streak") || "0");
    setStreak(savedStreak);

    async function fetchQuiz() {
      const today = new Date().toISOString().split("T")[0];
      const { data, error } = await supabase
        .from("daily_quiz")
        .select("*")
        .eq("quiz_date", today)
        .limit(50);

      if (!error && data && data.length > 0) {
        setQuestions(shuffleArray(data as QuizQuestion[]).slice(0, 5));
      } else {
        const { data: latest } = await supabase
          .from("daily_quiz")
          .select("*")
          .order("quiz_date", { ascending: false })
          .limit(50);
        if (latest) {
          setQuestions(shuffleArray(latest as QuizQuestion[]).slice(0, 5));
        }
      }
      setLoading(false);
    }

    fetchQuiz();
  }, []);

  const handleSelectOption = (index: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(index);
    if (index === questions[currentIndex].correct_index) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      const today = new Date().toISOString().split("T")[0];
      const lastPlayed = localStorage.getItem("exampulse_last_quiz_date");
      let currentStreak = Number(localStorage.getItem("exampulse_streak") || "0");

      if (lastPlayed !== today) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
        currentStreak = lastPlayed === yesterday ? currentStreak + 1 : 1;
        localStorage.setItem("exampulse_streak", String(currentStreak));
        localStorage.setItem("exampulse_last_quiz_date", today);
        setStreak(currentStreak);
      }
      setFinished(true);
    }
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `\u{1F525} I scored ${score}/${questions.length} on today's ExamPulse Daily Quiz!\n` +
        `\u{1F3C6} Current Streak: ${streak} day(s)\n\n` +
        `Can you beat my score? Play now:\nhttps://exampulse-five.vercel.app/quiz`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <p className="text-slate-400 animate-pulse">Loading today&apos;s quiz...</p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center">
        <p className="text-xl font-semibold mb-4">No quiz questions available right now.</p>
        <Link href="/" className="text-cyan-400 hover:underline">
          ← Back to ExamPulse
        </Link>
      </div>
    );
  }

  const currentQ = questions[currentIndex];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-4 py-8">
      <div className="max-w-xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="text-sm text-cyan-400 hover:underline">
            ← Back to Exams
          </Link>
          <span className="px-3 py-1 rounded-full bg-amber-500/15 text-amber-400 text-xs font-semibold">
            {"\u{1F525}"} {streak} Day Streak
          </span>
        </div>

        <h1 className="text-2xl font-bold mb-1">Daily 5-Question Quiz</h1>
        <p className="text-sm text-slate-400 mb-6">
          Test your PSC, SSC & Banking prep in 2 minutes.
        </p>

        {!finished ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
              <span>Question {currentIndex + 1} of {questions.length}</span>
              <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300">
                {currentQ.category}
              </span>
            </div>

            <h2 className="text-lg font-medium mb-5 leading-snug">
              {currentQ.question}
            </h2>

            <div className="space-y-3">
              {currentQ.options.map((opt, idx) => {
                let btnStyle = "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-100";
                if (selectedOption !== null) {
                  if (idx === currentQ.correct_index) {
                    btnStyle = "bg-emerald-600/20 border-emerald-500 text-emerald-300";
                  } else if (idx === selectedOption) {
                    btnStyle = "bg-rose-600/20 border-rose-500 text-rose-300";
                  } else {
                    btnStyle = "bg-slate-800/50 border-slate-800 text-slate-500";
                  }
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectOption(idx)}
                    disabled={selectedOption !== null}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition ${btnStyle}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {selectedOption !== null && (
              <div className="mt-5 p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 text-sm">
                <p className="font-semibold text-cyan-300 mb-1">
                  {selectedOption === currentQ.correct_index ? "Correct!" : "Incorrect"}
                </p>
                {currentQ.explanation && (
                  <p className="text-slate-300">{currentQ.explanation}</p>
                )}
              </div>
            )}

            {selectedOption !== null && (
              <button
                onClick={handleNext}
                className="mt-5 w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm transition"
              >
                {currentIndex + 1 === questions.length ? "Finish Quiz" : "Next Question →"}
              </button>
            )}
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center shadow-lg">
            <p className="text-4xl mb-2">{"\u{1F389}"}</p>
            <h2 className="text-2xl font-bold mb-1">Quiz Completed!</h2>
            <p className="text-slate-400 text-sm mb-5">
              You scored <span className="text-cyan-400 font-bold">{score}</span> out of{" "}
              <span className="font-bold">{questions.length}</span>
            </p>

            <div className="inline-block px-4 py-2 rounded-xl bg-amber-500/15 text-amber-400 font-semibold text-sm mb-6">
              {"\u{1F525}"} Streak: {streak} Day(s)
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={handleShareWhatsApp}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition"
              >
                Share Score on WhatsApp
              </button>
              <Link
                href="/"
                className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm transition"
              >
                Back to ExamPulse
              </Link>
            </div>
          </div>
        )}
      </div>
      <p className="mt-8 text-center text-xs text-gray-500">
        Questions are AI-generated for practice purposes and may occasionally contain errors.
        Please verify important facts with official sources. ExamPulse is not affiliated with
        Kerala PSC, SSC, or any government body.
      </p>
    </div>
  );
}