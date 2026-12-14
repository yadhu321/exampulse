"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Lock,
  PlusCircle,
  Trash2,
  ArrowLeft,
  CheckCircle2,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import { SITE_CONFIG } from "../../config/site";

const STAGES = [
  { id: 1, label: "1. Notification" },
  { id: 2, label: "2. Apply Open" },
  { id: 3, label: "3. Confirmation Open" },
  { id: 4, label: "4. Hall Ticket" },
  { id: 5, label: "5. Exam Date" },
  { id: 6, label: "6. Rank List" },
];

interface DbExam {
  id: string;
  category_no: string;
  title_en: string;
  title_ml: string;
  board: string;
  state: string;
  min_age: number;
  max_age_general: number;
  age_cutoff_date: string;
  qualifications: string[];
  gender: string;
  salary: string;
  vacancies: string;
  last_date: string;
  current_stage: number;
  stage_note_en: string;
  stage_note_ml: string;
  apply_url: string;
  highlights_en: string[];
  highlights_ml: string[];
}

export default function AdminDashboard() {
  const [pinInput, setPinInput] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState("");

  const [exams, setExams] = useState<DbExam[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const [categoryNo, setCategoryNo] = useState("Cat No: ");
  const [titleEn, setTitleEn] = useState("");
  const [titleMl, setTitleMl] = useState("");
  const [board, setBoard] = useState("Kerala PSC");
  const [stateRegion, setStateRegion] = useState("Kerala");
  const [minAge, setMinAge] = useState(18);
  const [maxAgeGeneral, setMaxAgeGeneral] = useState(36);
  const [ageCutoffDate, setAgeCutoffDate] = useState("01-01-2026");
  const [selectedQuals, setSelectedQuals] = useState<string[]>(["+2", "Degree", "PG"]);
  const [gender, setGender] = useState("All");
  const [salary, setSalary] = useState("₹26,500 - ₹60,700");
  const [vacancies, setVacancies] = useState("Anticipated");
  const [lastDate, setLastDate] = useState("2027-01-15");
  const [currentStage, setCurrentStage] = useState(2);
  const [stageNoteEn, setStageNoteEn] = useState("Online Application Open");
  const [stageNoteMl, setStageNoteMl] = useState("ഓൺലൈൻ അപേക്ഷകൾ സ്വീകരിക്കുന്നു");
  const [applyUrl, setApplyUrl] = useState("https://thulasi.psc.kerala.gov.in/thulasi/");
  const [highlightsEnText, setHighlightsEnText] = useState(
    "Check official notification before applying\nWritten OMR / CBT Examination"
  );
  const [highlightsMlText, setHighlightsMlText] = useState(
    "അപേക്ഷിക്കുന്നതിന് മുൻപ് ഒഫീഷ്യൽ വിജ്ഞാപനം പരിശോധിക്കുക\nOMR / കമ്പ്യൂട്ടർ പരീക്ഷ വഴി തിരഞ്ഞെടുപ്പ്"
  );

  const adminPin = process.env.NEXT_PUBLIC_ADMIN_PIN || "2026";

  useEffect(() => {
    const savedAuth = sessionStorage.getItem("exam_admin_auth");
    if (savedAuth === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  const fetchExams = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("exams")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setExams(data as DbExam[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (isAuthenticated && isSupabaseConfigured) {
      fetchExams();
    }
  }, [isAuthenticated, fetchExams]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === adminPin) {
      setIsAuthenticated(true);
      sessionStorage.setItem("exam_admin_auth", "true");
      setAuthError("");
    } else {
      setAuthError("Wrong Admin PIN! Check .env.local");
    }
  };

  const toggleQualification = (q: string) => {
    setSelectedQuals((prev) =>
      prev.includes(q) ? prev.filter((item) => item !== q) : [...prev, q]
    );
  };

  const handleAddExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);
    setStatusMsg("");

    const payload = {
      category_no: categoryNo,
      title_en: titleEn,
      title_ml: titleMl || titleEn,
      board,
      state: stateRegion,
      min_age: Number(minAge),
      max_age_general: Number(maxAgeGeneral),
      age_cutoff_date: ageCutoffDate,
      qualifications: selectedQuals.length > 0 ? selectedQuals : ["SSLC", "+2", "Degree", "PG"],
      gender,
      salary,
      vacancies,
      last_date: lastDate,
      current_stage: Number(currentStage),
      stage_note_en: stageNoteEn,
      stage_note_ml: stageNoteMl,
      apply_url: applyUrl,
      highlights_en: highlightsEnText.split("\n").filter((line) => line.trim() !== ""),
      highlights_ml: highlightsMlText.split("\n").filter((line) => line.trim() !== ""),
    };

    const { error } = await supabase.from("exams").insert([payload]);

    if (error) {
      setStatusMsg(`Error: ${error.message}`);
    } else {
      setStatusMsg("New Exam Published Successfully!");
      setTitleEn("");
      setTitleMl("");
      fetchExams();
    }
    setSaving(false);
  };

  const handleQuickStageUpdate = async (id: string, newStage: number) => {
    if (!supabase) return;
    const stageLabels: Record<number, { en: string; ml: string }> = {
      1: { en: "Notification Released", ml: "വിജ്ഞാപനം പുറത്തിറങ്ങി" },
      2: { en: "Online Application Active", ml: "ഓൺലൈൻ അപേക്ഷകൾ സ്വീകരിക്കുന്നു" },
      3: { en: "URGENT: Submit Exam Confirmation Now!", ml: "അടിയന്തരം: പരീക്ഷാ കൺഫർമേഷൻ നൽകുക!" },
      4: { en: "Hall Ticket Available for Download", ml: "ഹാൾ ടിക്കറ്റ് ഡൗൺലോഡ് ചെയ്യാം" },
      5: { en: "Exam Date Announced", ml: "പരീക്ഷാ തീയതി പ്രഖ്യാപിച്ചു" },
      6: { en: "Rank List Published", ml: "റാങ്ക് ലിസ്റ്റ് പ്രസിദ്ധീകരിച്ചു" },
    };

    const { error } = await supabase
      .from("exams")
      .update({
        current_stage: newStage,
        stage_note_en: stageLabels[newStage]?.en || "",
        stage_note_ml: stageLabels[newStage]?.ml || "",
      })
      .eq("id", id);

    if (!error) {
      fetchExams();
    }
  };

  const handleDeleteExam = async (id: string) => {
    if (!supabase || !confirm("Delete this exam permanently?")) return;
    const { error } = await supabase.from("exams").delete().eq("id", id);
    if (!error) {
      fetchExams();
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4"
        >
          <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-extrabold text-slate-900">
              {SITE_CONFIG.nameEn} Admin
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Enter your Admin PIN to manage live exams
            </p>
          </div>

          <input
            type="password"
            placeholder="Enter Admin PIN (default: 2026)"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            className="w-full px-4 py-3 text-center text-lg tracking-widest font-bold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          {authError && <p className="text-xs text-rose-600 font-bold text-center">{authError}</p>}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm cursor-pointer"
          >
            Unlock Dashboard
          </button>

          <Link
            href="/"
            className="block text-center text-xs text-slate-500 hover:text-indigo-600 pt-1"
          >
            ← Back to Public Site
          </Link>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-12">
      <header className="bg-slate-900 text-white px-4 py-4 shadow-md">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="font-extrabold text-base sm:text-lg">
                {SITE_CONFIG.nameEn} • Control Panel
              </h1>
              <p className="text-xs text-slate-400">
                Add new notifications & update live exam stages in 1 click
              </p>
            </div>
          </div>

          <button
            onClick={fetchExams}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        {!isSupabaseConfigured && (
          <div className="bg-rose-50 border border-rose-300 text-rose-800 p-4 rounded-2xl flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
            <div className="text-xs sm:text-sm">
              <p className="font-extrabold">Supabase Not Connected Yet!</p>
              <p className="mt-1">
                Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> inside your <code>.env.local</code>{" "}
                file and restart <code>npm run dev</code>.
              </p>
            </div>
          </div>
        )}

        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-base font-extrabold text-slate-800 mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            Live Exams in Database ({exams.length})
          </h2>

          {exams.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              No exams in Supabase yet. Use the form below to publish your first live exam!
            </p>
          ) : (
            <div className="space-y-3">
              {exams.map((exam) => (
                <div
                  key={exam.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs mb-1">
                      <span className="font-bold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded">
                        {exam.board}
                      </span>
                      <span className="text-slate-500">{exam.category_no}</span>
                      <span className="text-rose-600 font-semibold">Last: {exam.last_date}</span>
                    </div>
                    <p className="font-bold text-sm text-slate-900">{exam.title_en}</p>
                    <p className="text-xs text-slate-600">{exam.title_ml}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={exam.current_stage}
                      onChange={(e) => handleQuickStageUpdate(exam.id, Number(e.target.value))}
                      className="px-3 py-2 text-xs font-bold rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-indigo-500"
                    >
                      {STAGES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => handleDeleteExam(exam.id)}
                      className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                      title="Delete Exam"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
          <h2 className="text-base font-extrabold text-slate-800 mb-4 flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-indigo-600" />
            Publish New Exam Notification
          </h2>

          {statusMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              {statusMsg}
            </div>
          )}

          <form onSubmit={handleAddExam} className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Board</label>
                <select
                  value={board}
                  onChange={(e) => setBoard(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                >
                  <option value="Kerala PSC">Kerala PSC</option>
                  <option value="SSC">SSC</option>
                  <option value="RRB Railway">RRB Railway</option>
                  <option value="IBPS / Bank">IBPS / Bank</option>
                  <option value="UPSC">UPSC</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Region</label>
                <select
                  value={stateRegion}
                  onChange={(e) => setStateRegion(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                >
                  <option value="Kerala">Kerala</option>
                  <option value="All India">All India</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Category / Advt No
                </label>
                <input
                  type="text"
                  required
                  value={categoryNo}
                  onChange={(e) => setCategoryNo(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Post Title (English) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Village Field Assistant (VFA)"
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Post Title (Malayalam) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ഉദാ: വില്ലേജ് ഫീൽഡ് അസിസ്റ്റന്റ് (VFA)"
                  value={titleMl}
                  onChange={(e) => setTitleMl(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                Eligible Qualifications
              </label>
              <div className="flex flex-wrap gap-2">
                {["SSLC", "+2", "Degree", "PG"].map((q) => {
                  const active = selectedQuals.includes(q);
                  return (
                    <button
                      type="button"
                      key={q}
                      onClick={() => toggleQualification(q)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                        active
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-slate-50 text-slate-600 border-slate-300"
                      }`}
                    >
                      {q}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Min Age</label>
                <input
                  type="number"
                  value={minAge}
                  onChange={(e) => setMinAge(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Max Age (Gen)
                </label>
                <input
                  type="number"
                  value={maxAgeGeneral}
                  onChange={(e) => setMaxAgeGeneral(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Cutoff Date</label>
                <input
                  type="text"
                  value={ageCutoffDate}
                  onChange={(e) => setAgeCutoffDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                >
                  <option value="All">All</option>
                  <option value="Female">Female Only</option>
                  <option value="Male">Male Only</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Salary Scale</label>
                <input
                  type="text"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Vacancies</label>
                <input
                  type="text"
                  value={vacancies}
                  onChange={(e) => setVacancies(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Last Date (YYYY-MM-DD)
                </label>
                <input
                  type="date"
                  required
                  value={lastDate}
                  onChange={(e) => setLastDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Current Stage</label>
                <select
                  value={currentStage}
                  onChange={(e) => setCurrentStage(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                >
                  {STAGES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Stage Note (English)
                </label>
                <input
                  type="text"
                  value={stageNoteEn}
                  onChange={(e) => setStageNoteEn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Stage Note (Malayalam)
                </label>
                <input
                  type="text"
                  value={stageNoteMl}
                  onChange={(e) => setStageNoteMl(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Official Apply Portal URL
              </label>
              <input
                type="url"
                required
                value={applyUrl}
                onChange={(e) => setApplyUrl(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Highlights English (One per line)
                </label>
                <textarea
                  rows={3}
                  value={highlightsEnText}
                  onChange={(e) => setHighlightsEnText(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Highlights Malayalam (One per line)
                </label>
                <textarea
                  rows={3}
                  value={highlightsMlText}
                  onChange={(e) => setHighlightsMlText(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving || !isSupabaseConfigured}
              className="w-full py-3 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white font-extrabold text-sm shadow-md transition cursor-pointer"
            >
              {saving ? "Publishing..." : "Publish Exam to Live Site"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}