"use client";

import React, { useState, useMemo } from "react";
import {
  Calculator,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Sparkles,
  Info,
} from "lucide-react";

interface AgeCalculatorProps {
  lang: "ml" | "en";
}

function getDetailedAgeDiff(dobStr: string, cutoffStr: string) {
  if (!dobStr || !cutoffStr) return null;
  const dob = new Date(dobStr);
  const cutoff = new Date(cutoffStr);

  if (isNaN(dob.getTime()) || isNaN(cutoff.getTime()) || cutoff < dob) {
    return null;
  }

  let years = cutoff.getFullYear() - dob.getFullYear();
  let months = cutoff.getMonth() - dob.getMonth();
  let days = cutoff.getDate() - dob.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(cutoff.getFullYear(), cutoff.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  return { years, months, days };
}

export default function AgeCalculator({ lang }: AgeCalculatorProps) {
  const [dob, setDob] = useState<string>("");
  const [cutoffDate, setCutoffDate] = useState<string>("2026-01-01");
  const [category, setCategory] = useState<"General" | "OBC" | "SC/ST">("General");
  const [minAge, setMinAge] = useState<number>(18);
  const [maxAge, setMaxAge] = useState<number>(36);

  const relaxation = category === "OBC" ? 3 : category === "SC/ST" ? 5 : 0;
  const effectiveMaxAge = maxAge + relaxation;

  const ageResult = useMemo(() => getDetailedAgeDiff(dob, cutoffDate), [dob, cutoffDate]);

  const eligibilityStatus = useMemo(() => {
    if (!ageResult) return null;
    if (ageResult.years < minAge) {
      return "underage";
    }
    if (
      ageResult.years > effectiveMaxAge ||
      (ageResult.years === effectiveMaxAge && (ageResult.months > 0 || ageResult.days > 0))
    ) {
      return "overage";
    }
    return "eligible";
  }, [ageResult, minAge, effectiveMaxAge]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-2xl p-6 mb-6 shadow-lg">
        <span className="inline-flex items-center gap-1.5 bg-white/10 text-amber-300 text-xs font-bold px-3 py-1 rounded-full mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          {lang === "ml" ? "കൃത്യമായ പ്രായപരിധി പരിശോധന" : "Exact Cutoff Age & Relaxation Tool"}
        </span>
        <h2 className="text-xl sm:text-2xl font-extrabold mb-1">
          {lang === "ml"
            ? "PSC / SSC കറക്റ്റ് ഏജ് കാൽക്കുലേറ്റർ"
            : "Exact Govt Exam Age Calculator"}
        </h2>
        <p className="text-indigo-200 text-xs sm:text-sm">
          {lang === "ml"
            ? "നോട്ടിഫിക്കേഷനിൽ പറയുന്ന തീയതി പ്രകാരം നിങ്ങൾക്ക് എത്ര വയസ്സും മാസവും ദിവസവും ആയെന്നും അപേക്ഷിക്കാൻ അർഹതയുണ്ടോ എന്നും കൃത്യമായി അറിയാം."
            : "Check your exact age in Years, Months & Days as on the notification cutoff date."}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm">
        {/* Left Inputs (7 Cols) */}
        <div className="md:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* DOB */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                {lang === "ml" ? "നിങ്ങളുടെ ജനനത്തീയതി (DOB)" : "Your Date of Birth"}
              </label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
              />
            </div>

            {/* Cutoff Date */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
                <Calculator className="w-3.5 h-3.5 text-indigo-600" />
                {lang === "ml" ? "പ്രായം കണക്കാക്കുന്ന തീയതി" : "Age As On (Cutoff Date)"}
              </label>
              <input
                type="date"
                value={cutoffDate}
                onChange={(e) => setCutoffDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
              />
            </div>
          </div>

          {/* Quick Cutoff Presets */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500 font-semibold">
              {lang === "ml" ? "സാധാരണ തീയതികൾ:" : "Quick Presets:"}
            </span>
            <button
              type="button"
              onClick={() => setCutoffDate("2026-01-01")}
              className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold cursor-pointer"
            >
              01-01-2026 (Kerala PSC)
            </button>
            <button
              type="button"
              onClick={() => setCutoffDate("2026-08-01")}
              className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold cursor-pointer"
            >
              01-08-2026 (SSC)
            </button>
            <button
              type="button"
              onClick={() => setCutoffDate("2027-01-01")}
              className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold cursor-pointer"
            >
              01-01-2027
            </button>
          </div>

          {/* Category */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
              {lang === "ml" ? "വിഭാഗം (Age Relaxation)" : "Reservation Category"}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as "General" | "OBC" | "SC/ST")}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
            >
              <option value="General">General (No Relaxation)</option>
              <option value="OBC">OBC / EWS (+3 Years Relaxation)</option>
              <option value="SC/ST">SC / ST (+5 Years Relaxation)</option>
            </select>
          </div>

          {/* Post Min & Max Age */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {lang === "ml" ? "കുറഞ്ഞ പ്രായം (Min Age)" : "Post Min Age"}
              </label>
              <input
                type="number"
                value={minAge}
                onChange={(e) => setMinAge(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {lang === "ml" ? "പരമാവധി പ്രായം (General Max)" : "General Max Age"}
              </label>
              <input
                type="number"
                value={maxAge}
                onChange={(e) => setMaxAge(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl bg-slate-50"
              />
            </div>
          </div>
        </div>

        {/* Right Result Box (5 Cols) */}
        <div className="md:col-span-5 flex flex-col justify-center bg-slate-50 rounded-2xl p-5 border border-slate-200">
          {!ageResult ? (
            <div className="text-center py-8 text-slate-400">
              <Info className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-xs font-medium">
                {lang === "ml"
                  ? "ഇടതുവശത്ത് നിങ്ങളുടെ ജനനത്തീയതി നൽകുമ്പോൾ കൃത്യമായ പ്രായം ഇവിടെ കാണാം"
                  : "Enter your Date of Birth on the left to see exact age calculation"}
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-center">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {lang === "ml" ? "കട്ട്-ഓഫ് തീയതിയിലെ പ്രായം" : "Exact Age on Cutoff Date"}
                </span>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-xs">
                    <span className="block text-xl font-black text-indigo-600">
                      {ageResult.years}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      {lang === "ml" ? "വർഷം" : "Years"}
                    </span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-xs">
                    <span className="block text-xl font-black text-indigo-600">
                      {ageResult.months}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      {lang === "ml" ? "മാസം" : "Months"}
                    </span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-xs">
                    <span className="block text-xl font-black text-indigo-600">
                      {ageResult.days}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      {lang === "ml" ? "ദിവസം" : "Days"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-600 bg-white px-3 py-2 rounded-xl border border-slate-200">
                {lang === "ml" ? "നിങ്ങളുടെ കാറ്റഗറി പ്രായപരിധി: " : "Your Allowed Range: "}
                <strong className="text-slate-900">
                  {minAge} - {effectiveMaxAge} {lang === "ml" ? "വയസ്സ്" : "Yrs"}
                </strong>
                {relaxation > 0 && (
                  <span className="text-indigo-600 font-bold"> (+{relaxation} {category})</span>
                )}
              </div>

              {eligibilityStatus === "eligible" && (
                <div className="p-3.5 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center justify-center gap-2 font-extrabold text-sm">
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
                  <span>
                    {lang === "ml"
                      ? "നിങ്ങൾക്ക് ഈ പരീക്ഷയ്ക്ക് അപേക്ഷിക്കാൻ അർഹതയുണ്ട്!"
                      : "You are Eligible by Age!"}
                  </span>
                </div>
              )}

              {eligibilityStatus === "underage" && (
                <div className="p-3.5 rounded-xl bg-amber-100 text-amber-800 border border-amber-200 flex items-center justify-center gap-2 font-extrabold text-sm">
                  <XCircle className="w-5 h-5 shrink-0 text-amber-600" />
                  <span>
                    {lang === "ml"
                      ? `കുറഞ്ഞ പ്രായം (${minAge} വയസ്സ്) പൂർത്തിയായിട്ടില്ല`
                      : `Minimum age (${minAge} yrs) not reached`}
                  </span>
                </div>
              )}

              {eligibilityStatus === "overage" && (
                <div className="p-3.5 rounded-xl bg-rose-100 text-rose-800 border border-rose-200 flex items-center justify-center gap-2 font-extrabold text-sm">
                  <XCircle className="w-5 h-5 shrink-0 text-rose-600" />
                  <span>
                    {lang === "ml"
                      ? `പ്രായപരിധി (${effectiveMaxAge} വയസ്സ്) കഴിഞ്ഞു`
                      : `Exceeds max age limit (${effectiveMaxAge} yrs)`}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}