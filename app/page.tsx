"use client";

import React, { useState, useEffect, useMemo } from "react";
import SidebarDrawer from "@/components/sidebarDrawer";
import Link from "next/link";
import {
  Globe,
  Sparkles,
  CheckCircle2,
  UserCheck,
  RotateCcw,
  Calendar,
  GraduationCap,
  MapPin,
  ShieldCheck,
  Briefcase,
  ArrowRight,
  Share2,
  Clock,
  X,
  ExternalLink,
  AlertCircle,
  Users,
  FileText,
  Check,
  Image as ImageIcon,
  Calculator,
  BellRing,
} from "lucide-react";
import { SITE_CONFIG } from "../config/site";
import { supabase } from "../lib/supabase";
import PhotoResizer from "../components/PhotoResizer";
import AgeCalculator from "../components/AgeCalculator";

const EXAM_STAGES = [
  { id: 1, en: "Notification", ml: "വിജ്ഞാപനം" },
  { id: 2, en: "Apply Open", ml: "അപേക്ഷിക്കാം" },
  { id: 3, en: "Confirmation", ml: "കൺഫർമേഷൻ" },
  { id: 4, en: "Hall Ticket", ml: "ഹാൾ ടിക്കറ്റ്" },
  { id: 5, en: "Exam Date", ml: "പരീക്ഷ" },
  { id: 6, en: "Rank List", ml: "റാങ്ക് ലിസ്റ്റ്" },
];

interface ExamItem {
  id: string;
  categoryNo: string;
  titleEn: string;
  titleMl: string;
  board: string;
  state: string;
  minAge: number;
  maxAgeGeneral: number;
  ageCutoffDate: string;
  qualifications: string[];
  gender: "All" | "Male" | "Female";
  salary: string;
  vacancies: string;
  lastDate: string;
  currentStage: number;
  stageNoteEn: string;
  stageNoteMl: string;
  applyUrl: string;
  highlightsEn: string[];
  highlightsMl: string[];
}

const FALLBACK_EXAMS: ExamItem[] = [
  {
    id: "kpsc-ldc",
    categoryNo: "Cat No: 502/2026",
    titleEn: "Lower Division Clerk (LDC) - 14 Districts",
    titleMl: "ലോവർ ഡിവിഷൻ ക്ലാർക്ക് (LDC) - 14 ജില്ലകൾ",
    board: "Kerala PSC",
    state: "Kerala",
    minAge: 18,
    maxAgeGeneral: 36,
    ageCutoffDate: "01-01-2026",
    qualifications: ["+2", "Degree", "PG"],
    gender: "All",
    salary: "₹26,500 - ₹60,700",
    vacancies: "Anticipated (District-wise)",
    lastDate: "2026-12-28",
    currentStage: 2,
    stageNoteEn: "One-Time Registration & Online Application Active",
    stageNoteMl: "തുളസി പ്രൊഫൈൽ വഴി ഇപ്പോൾ അപേക്ഷിക്കാം",
    applyUrl: "https://thulasi.psc.kerala.gov.in/thulasi/",
    highlightsEn: [
      "Plus Two (+2) or equivalent qualification required",
      "Selection through OMR Preliminary & Main Exam",
      "14 District-wise separate rank lists",
    ],
    highlightsMl: [
      "പ്ലസ് ടു (+2) അല്ലെങ്കിൽ തത്തുല്യ യോഗ്യത വേണം",
      "പ്രിലിമിനറി, മെയിൻ OMR പരീക്ഷകൾ വഴി തിരഞ്ഞെടുപ്പ്",
      "14 ജില്ലകളിലേക്കും പ്രത്യേകം റാങ്ക് ലിസ്റ്റുകൾ",
    ],
  },
  {
    id: "kpsc-lgs",
    categoryNo: "Cat No: 510/2026",
    titleEn: "Last Grade Servants (LGS) - Various Depts",
    titleMl: "ലാസ്റ്റ് ഗ്രേഡ് സെർവന്റ്സ് (LGS) - വിവിധ വകുപ്പുകൾ",
    board: "Kerala PSC",
    state: "Kerala",
    minAge: 18,
    maxAgeGeneral: 36,
    ageCutoffDate: "01-01-2026",
    qualifications: ["SSLC", "+2", "Degree", "PG"],
    gender: "All",
    salary: "₹23,000 - ₹50,200",
    vacancies: "Anticipated (1,500+ Expected)",
    lastDate: "2026-12-30",
    currentStage: 2,
    stageNoteEn: "Application Window Open • Check Degree Bar Rules",
    stageNoteMl: "അപേക്ഷകൾ സ്വീകരിക്കുന്നു • അവസാന തീയതി ഡിസംബർ 30",
    applyUrl: "https://thulasi.psc.kerala.gov.in/thulasi/",
    highlightsEn: [
      "Pass in Standard VII / SSLC (Check exact degree bar rules)",
      "Direct OMR objective test (100 Marks)",
      "High vacancy turnover across all 14 districts",
    ],
    highlightsMl: [
      "ഏഴാം ക്ലാസ് / SSLC ജയിച്ചവർക്ക് അപേക്ഷിക്കാം",
      "100 മാർക്കിന്റെ നേരിട്ടുള്ള OMR ഒബ്ജക്റ്റീവ് പരീക്ഷ",
      "എല്ലാ ജില്ലകളിലും ധാരാളം ഒഴിവുകൾ വരാൻ സാധ്യത",
    ],
  },
  {
    id: "kpsc-degree-prelims",
    categoryNo: "Cat No: 412/2026",
    titleEn: "Degree Level Common Preliminary Exam (SI / Secretariat Asst)",
    titleMl: "ഡിഗ്രി ലെവൽ കോമൺ പ്രിലിമിനറി പരീക്ഷ (SI / സെക്രട്ടേറിയറ്റ്)",
    board: "Kerala PSC",
    state: "Kerala",
    minAge: 18,
    maxAgeGeneral: 36,
    ageCutoffDate: "01-01-2026",
    qualifications: ["Degree", "PG"],
    gender: "All",
    salary: "₹39,300 - ₹83,000",
    vacancies: "Multiple Posts Combined",
    lastDate: "2026-12-18",
    currentStage: 3,
    stageNoteEn: "URGENT: Submit Exam Confirmation Before Dec 18!",
    stageNoteMl: "അടിയന്തരം: ഡിസംബർ 18-ന് മുൻപ് കൺഫർമേഷൻ നൽകുക!",
    applyUrl: "https://thulasi.psc.kerala.gov.in/thulasi/",
    highlightsEn: [
      "Mandatory to submit confirmation in Thulasi profile to get Hall Ticket",
      "Covers Sub Inspector, Secretariat Assistant, BDO posts",
      "Exam scheduled for next month",
    ],
    highlightsMl: [
      "ഹാൾ ടിക്കറ്റ് ലഭിക്കാൻ തുളസി പ്രൊഫൈലിൽ കൺഫർമേഷൻ നിർബന്ധമാണ്",
      "സബ് ഇൻസ്പെക്ടർ, സെക്രട്ടേറിയറ്റ് അസിസ്റ്റന്റ് തസ്തികകൾ ഉൾപ്പെടുന്നു",
      "അടുത്ത മാസം പരീക്ഷ നടക്കും",
    ],
  },
  {
    id: "ssc-cgl",
    categoryNo: "Advt: SSC/CGL/2026",
    titleEn: "SSC Combined Graduate Level (CGL)",
    titleMl: "എസ്.എസ്.സി സി.ജി.എൽ (CGL) - കേന്ദ്ര സർക്കാർ",
    board: "SSC",
    state: "All India",
    minAge: 18,
    maxAgeGeneral: 32,
    ageCutoffDate: "01-08-2026",
    qualifications: ["Degree", "PG"],
    gender: "All",
    salary: "₹44,900 - ₹1,42,400",
    vacancies: "14,500+ All India",
    lastDate: "2027-01-12",
    currentStage: 2,
    stageNoteEn: "OTR & Online Application Open on ssc.gov.in",
    stageNoteMl: "ssc.gov.in വഴി ഓൺലൈൻ അപേക്ഷ നൽകാം",
    applyUrl: "https://ssc.gov.in/",
    highlightsEn: [
      "Any Bachelor's Degree from a recognized university",
      "No application fee for Female, SC, ST, and Ex-Servicemen",
      "Tier-1 & Tier-2 Computer Based Examination (CBT)",
    ],
    highlightsMl: [
      "ഏതെങ്കിലും വിഷയത്തിലുള്ള അംഗീകൃത ബിരുദം (Degree)",
      "വനിതകൾക്കും SC/ST വിഭാഗത്തിനും അപേക്ഷാ ഫീസ് ഇല്ല",
      "ടയർ-1, ടയർ-2 കമ്പ്യൂട്ടർ അധിഷ്ഠിത പരീക്ഷകൾ",
    ],
  },
];

function calculateExactAge(dobString: string) {
  if (!dobString) return null;
  const dob = new Date(dobString);
  const today = new Date();
  let years = today.getFullYear() - dob.getFullYear();
  let months = today.getMonth() - dob.getMonth();
  let days = today.getDate() - dob.getDate();

  if (days < 0) {
    months--;
    days += 30;
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  return { years, months };
}

function getDaysRemaining(dateString: string) {
  const target = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  const diffTime = target.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [lang, setLang] = useState<"en" | "ml">("en");
  const [activeTab, setActiveTab] = useState<"exams" | "photo" | "age">("exams");

  const [examsList, setExamsList] = useState<ExamItem[]>(FALLBACK_EXAMS);

  const [dob, setDob] = useState<string>("");
  const [qualification, setQualification] = useState<string>("All");
  const [category, setCategory] = useState<"General" | "OBC" | "SC/ST">("General");
  const [gender, setGender] = useState<"All" | "Male" | "Female">("All");
  const [region, setRegion] = useState<"All" | "Kerala" | "All India">("All");
  const [isSaved, setIsSaved] = useState<boolean>(false);

  const [selectedExam, setSelectedExam] = useState<ExamItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("exam_user_profile");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.dob) setDob(parsed.dob);
        if (parsed.qualification) setQualification(parsed.qualification);
        if (parsed.category) setCategory(parsed.category);
        if (parsed.gender) setGender(parsed.gender);
        if (parsed.region) setRegion(parsed.region);
        setIsSaved(true);
      } catch (e) {
        console.error("Failed to parse profile", e);
      }
    }

    async function loadLiveExams() {
      if (!supabase) return;
      const { data, error } = await supabase
        .from("exams")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        const mapped: ExamItem[] = data.map((row) => ({
          id: row.id,
          categoryNo: row.category_no,
          titleEn: row.title_en,
          titleMl: row.title_ml,
          board: row.board,
          state: row.state,
          minAge: row.min_age,
          maxAgeGeneral: row.max_age_general,
          ageCutoffDate: row.age_cutoff_date,
          qualifications: row.qualifications || [],
          gender: row.gender || "All",
          salary: row.salary,
          vacancies: row.vacancies,
          lastDate: row.last_date,
          currentStage: row.current_stage,
          stageNoteEn: row.stage_note_en,
          stageNoteMl: row.stage_note_ml,
          applyUrl: row.apply_url,
          highlightsEn: row.highlights_en || [],
          highlightsMl: row.highlights_ml || [],
        }));
        setExamsList(mapped);
      }
    }

    loadLiveExams();
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (dob || qualification !== "All" || category !== "General" || gender !== "All" || region !== "All") {
      localStorage.setItem(
        "exam_user_profile",
        JSON.stringify({ dob, qualification, category, gender, region })
      );
      setIsSaved(true);
    }
  }, [mounted, dob, qualification, category, gender, region]);

  const handleReset = () => {
    setDob("");
    setQualification("All");
    setCategory("General");
    setGender("All");
    setRegion("All");
    setIsSaved(false);
    localStorage.removeItem("exam_user_profile");
  };

  const exactAge = useMemo(() => (mounted ? calculateExactAge(dob) : null), [mounted, dob]);
  const ageRelaxation = category === "OBC" ? 3 : category === "SC/ST" ? 5 : 0;

  const confirmationExams = useMemo(
    () => examsList.filter((exam) => exam.currentStage === 3),
    [examsList]
  );

  const eligibleExams = useMemo(() => {
    return examsList.filter((exam) => {
      if (exactAge !== null) {
        const allowedMaxAge = exam.maxAgeGeneral + ageRelaxation;
        if (exactAge.years < exam.minAge || exactAge.years > allowedMaxAge) {
          return false;
        }
      }
      if (qualification !== "All" && !exam.qualifications.includes(qualification)) {
        return false;
      }
      if (gender !== "All" && exam.gender !== "All" && exam.gender !== gender) {
        return false;
      }
      if (region !== "All" && exam.state !== region) {
        return false;
      }
      return true;
    });
  }, [examsList, exactAge, ageRelaxation, qualification, gender, region]);

  const handleWhatsAppShare = (exam: ExamItem) => {
    const title = lang === "ml" ? exam.titleMl : exam.titleEn;
    const message =
      lang === "ml"
        ? `📢 *${title}* (${exam.board})\n✅ യോഗ്യത: ${exam.qualifications.join(", ")}\n📅 അവസാന തീയതി: ${exam.lastDate}\n💰 ശമ്പളം: ${exam.salary}\n\nനിങ്ങൾക്ക് ഈ പരീക്ഷയ്ക്ക് യോഗ്യതയുണ്ടോ എന്ന് 5 സെക്കൻഡിൽ പരിശോധിക്കാം 👇\nhttps://${SITE_CONFIG.domain}`
        : `📢 *${title}* (${exam.board})\n✅ Qualification: ${exam.qualifications.join(", ")}\n📅 Last Date: ${exam.lastDate}\n💰 Salary: ${exam.salary}\n\nCheck your exact eligibility in 5 seconds 👇\nhttps://${SITE_CONFIG.domain}`;

    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
    setCopiedId(exam.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <SidebarDrawer lang={lang} setLang={setLang} />
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-extrabold text-lg shadow-sm">
              {SITE_CONFIG.nameEn.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h1 className="font-extrabold text-lg leading-none text-slate-900">
                {lang === "ml" ? SITE_CONFIG.nameMl : SITE_CONFIG.nameEn}{" "}
                <span className="text-indigo-600 text-sm font-bold">
                  {lang === "en" && SITE_CONFIG.nameSubEn}
                </span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === "ml" ? SITE_CONFIG.taglineMl : SITE_CONFIG.taglineEn}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
  <a
  
    href="https://t.me/exampulse26"
    target="_blank"
    rel="noopener noreferrer"
    className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#229ED9] hover:bg-[#1b86b9] text-white text-xs sm:text-sm font-semibold shadow-sm transition"
  >
    <svg
      className="w-4 h-4 fill-current shrink-0"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
    <span>{lang === "ml" ? "ടെലിഗ്രാം" : "Telegram"}</span>
  </a>

  <Link
  href="/quiz"
  className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 text-xs font-semibold transition"
>
  {"\u{1F3AF}"} Daily Quiz
</Link>

<Link
  href="/mock"
  className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-blue-500/15 text-blue-400 hover:bg-blue-500/25 text-sm font-medium transition"
>
  📝 {lang === "ml" ? "മോക്ക് ടെസ്റ്റ്" : "Mini Mocks"}
</Link>

  <button
    onClick={() => setLang(lang === "ml" ? "en" : "ml")}
    className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs sm:text-sm font-semibold transition"
  >
    <Globe className="w-4 h-4" />
    {lang === "ml" ? "English" : "മലയാളം"}
  </button>
</div>
        </div>

        <div className="bg-slate-100/80 border-t border-slate-200/70 overflow-x-auto">
          <div className="max-w-5xl mx-auto px-4 flex gap-2 py-2 whitespace-nowrap">
            <button
              onClick={() => setActiveTab("exams")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                activeTab === "exams"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white text-slate-600 hover:text-indigo-600 border border-slate-200"
              }`}
            >
              <Briefcase className="w-4 h-4" />
              {lang === "ml" ? "പരീക്ഷകളും യോഗ്യതയും" : "Exams & Eligibility"}
            </button>

            <button
              onClick={() => setActiveTab("photo")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                activeTab === "photo"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white text-slate-600 hover:text-indigo-600 border border-slate-200"
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              {lang === "ml" ? "PSC ഫോട്ടോ & ഒപ്പ് മേക്കർ" : "Photo & Sign Maker"}
              <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded bg-amber-400 text-slate-900 font-black">
                FREE
              </span>
            </button>

            <button
              onClick={() => setActiveTab("age")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                activeTab === "age"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white text-slate-600 hover:text-indigo-600 border border-slate-200"
              }`}
            >
              <Calculator className="w-4 h-4" />
              {lang === "ml" ? "ഏജ് കാൽക്കുലേറ്റർ" : "Age Calculator"}
            </button>
          </div>
        </div>
      </header>

      {activeTab === "photo" ? (
        <PhotoResizer lang={lang} />
      ) : activeTab === "age" ? (
        <AgeCalculator lang={lang} />
      ) : (
        <>
          {confirmationExams.length > 0 && (
            <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5">
              <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-amber-900">
                  <span className="inline-flex items-center gap-1 bg-amber-500 text-white text-[11px] font-black px-2 py-0.5 rounded-md animate-pulse">
                    <BellRing className="w-3 h-3" />
                    {lang === "ml" ? "കൺഫർമേഷൻ അലർട്ട്" : "CONFIRMATION OPEN"}
                  </span>
                  <span className="font-bold">
                    {lang === "ml"
                      ? `${confirmationExams[0].titleMl} (${confirmationExams[0].categoryNo}) — അവസാന തീയതി: ${confirmationExams[0].lastDate}`
                      : `${confirmationExams[0].titleEn} (${confirmationExams[0].categoryNo}) — Submit before ${confirmationExams[0].lastDate}`}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedExam(confirmationExams[0])}
                  className="text-xs font-extrabold text-amber-800 underline hover:text-amber-950 cursor-pointer"
                >
                  {lang === "ml" ? "വിശദാംശങ്ങൾ കാണുക →" : "View Details →"}
                </button>
              </div>
            </div>
          )}

          <section className="bg-gradient-to-b from-indigo-900 via-indigo-800 to-slate-900 text-white pt-8 pb-12 px-4">
            <div className="max-w-5xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full text-xs font-medium text-amber-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  {lang === "ml"
                    ? "ലോഗിൻ ചെയ്യാതെ തന്നെ നിങ്ങളുടെ യോഗ്യത പരിശോധിക്കാം"
                    : "No Login Needed • Auto-Saves on Your Device"}
                </span>

                {mounted && isSaved && (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-300 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {lang === "ml" ? "വിവരങ്ങൾ സേവ് ചെയ്തിട്ടുണ്ട്" : "Profile Auto-Saved"}
                  </span>
                )}
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold mb-2 leading-snug">
                {lang === "ml"
                  ? "നിങ്ങൾക്ക് എഴുതാൻ പറ്റുന്ന പരീക്ഷകൾ ഏതൊക്കെ?"
                  : "Find Govt Exams You Are Eligible For"}
              </h2>
              <p className="text-indigo-200 text-sm mb-6">
                {lang === "ml"
                  ? "താഴെ നിങ്ങളുടെ വിവരങ്ങൾ നൽകുക. കാറ്റഗറി അനുസരിച്ചുള്ള പ്രായപരിധി ഇളവ് (Age Relaxation) തനിയെ കണക്കുകൂട്ടും."
                  : "Enter your details below. Age relaxation for OBC (+3 yrs) & SC/ST (+5 yrs) is applied automatically."}
              </p>

              <div className="bg-white text-slate-800 p-5 sm:p-6 rounded-2xl shadow-2xl border border-slate-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mb-1.5">
                      <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                      {lang === "ml" ? "ജനനത്തീയതി (Date of Birth)" : "Date of Birth"}
                    </label>
                    <input
                      type="date"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                    />
                    {exactAge && (
                      <p className="text-xs text-indigo-600 font-semibold mt-1">
                        {lang === "ml"
                          ? `നിലവിലെ പ്രായം: ${exactAge.years} വയസ്സ്, ${exactAge.months} മാസം`
                          : `Current Age: ${exactAge.years} Yrs, ${exactAge.months} Mos`}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mb-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                      {lang === "ml" ? "വിദ്യാഭ്യാസ യോഗ്യത" : "Highest Qualification"}
                    </label>
                    <select
                      value={qualification}
                      onChange={(e) => setQualification(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                    >
                      <option value="All">
                        {lang === "ml" ? "എല്ലാം കാണിക്കുക (All)" : "Show All Qualifications"}
                      </option>
                      <option value="SSLC">SSLC (10th Pass)</option>
                      <option value="+2">Plus Two (+2 / VHSE)</option>
                      <option value="Degree">Degree (BA, BSc, BCom, etc.)</option>
                      <option value="PG">PG / Professional (MCA, B.Tech, MSc)</option>
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mb-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                      {lang === "ml" ? "വിഭാഗം (Category)" : "Reservation Category"}
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as "General" | "OBC" | "SC/ST")}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                    >
                      <option value="General">General (No Relaxation)</option>
                      <option value="OBC">OBC / EWS (+3 Years Age Limit)</option>
                      <option value="SC/ST">SC / ST (+5 Years Age Limit)</option>
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mb-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                      {lang === "ml" ? "ജെൻഡർ (Gender)" : "Gender"}
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as "All" | "Male" | "Female")}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                    >
                      <option value="All">
                        {lang === "ml" ? "എല്ലാവർക്കും (All)" : "All Genders"}
                      </option>
                      <option value="Male">{lang === "ml" ? "പുരുഷൻ (Male)" : "Male"}</option>
                      <option value="Female">{lang === "ml" ? "സ്ത്രീ (Female)" : "Female"}</option>
                    </select>
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mb-1.5">
                      <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                      {lang === "ml" ? "പരീക്ഷാ മേഖല (Region)" : "Exam Region"}
                    </label>
                    <select
                      value={region}
                      onChange={(e) => setRegion(e.target.value as "All" | "Kerala" | "All India")}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                    >
                      <option value="All">
                        {lang === "ml" ? "കേരളം + ഓൾ ഇന്ത്യ (All)" : "Kerala + All India"}
                      </option>
                      <option value="Kerala">
                        {lang === "ml" ? "കേരള പി.എസ്.സി മാത്രം (Kerala PSC)" : "Kerala PSC Only"}
                      </option>
                      <option value="All India">
                        {lang === "ml" ? "കേന്ദ്ര സർക്കാർ (SSC / RRB / Bank)" : "Central Govt (All India)"}
                      </option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      onClick={handleReset}
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      {lang === "ml" ? "ക്ലിയർ ചെയ്യുക (Reset)" : "Reset Details"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <main className="max-w-5xl mx-auto px-4 py-8">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-800 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-indigo-600" />
                {lang === "ml"
                  ? `നിങ്ങൾക്ക് യോഗ്യതയുള്ള പരീക്ഷകൾ (${eligibleExams.length})`
                  : `Your Eligible Exams (${eligibleExams.length})`}
              </h3>
              {ageRelaxation > 0 && (
                <span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full">
                  +{ageRelaxation} Yrs {category} Relaxation Applied
                </span>
              )}
            </div>

            {eligibleExams.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                <p className="text-slate-600 font-semibold mb-2">
                  {lang === "ml"
                    ? "നൽകിയ വിവരങ്ങൾ അനുസരിച്ച് നിലവിൽ പരീക്ഷകളൊന്നും ലഭ്യമല്ല."
                    : "No matching exams found for the selected criteria."}
                </p>
                <button
                  onClick={handleReset}
                  className="text-sm text-indigo-600 font-bold underline cursor-pointer"
                >
                  {lang === "ml" ? "എല്ലാ പരീക്ഷകളും കാണാൻ Reset ക്ലിക്ക് ചെയ്യുക" : "Reset filters to view all"}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {eligibleExams.map((exam) => {
                  const effectiveMaxAge = exam.maxAgeGeneral + ageRelaxation;
                  const daysLeft = mounted ? getDaysRemaining(exam.lastDate) : null;
                  const isUrgent = daysLeft !== null && daysLeft >= 0 && daysLeft <= 7;
                  const isConfirmation = exam.currentStage === 3;

                  return (
                    <div
                      key={exam.id}
                      className={`bg-white rounded-2xl border p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between ${
                        isConfirmation
                          ? "border-amber-400 ring-1 ring-amber-200"
                          : "border-slate-200 hover:border-indigo-300"
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                          <div className="flex items-center gap-1.5">
                            <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-indigo-50 text-indigo-700">
                              {exam.board}
                            </span>
                            <span className="text-[11px] font-medium text-slate-400">
                              {exam.categoryNo}
                            </span>
                          </div>

                          {daysLeft !== null &&
                            (daysLeft >= 0 ? (
                              <span
                                className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg ${
                                  isUrgent
                                    ? "bg-rose-100 text-rose-700 animate-pulse"
                                    : "bg-emerald-50 text-emerald-700"
                                }`}
                              >
                                <Clock className="w-3.5 h-3.5" />
                                {daysLeft === 0
                                  ? lang === "ml"
                                    ? "ഇന്ന് അവസാന തീയതി!"
                                    : "Ends Today!"
                                  : lang === "ml"
                                  ? `${daysLeft} ദിവസം കൂടി ബാക്കി`
                                  : `${daysLeft} Days Left`}
                              </span>
                            ) : (
                              <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                                {lang === "ml" ? "അപേക്ഷ അവസാനിച്ചു" : "Closed"}
                              </span>
                            ))}
                        </div>

                        <h4 className="text-base sm:text-lg font-extrabold text-slate-900 mb-3 leading-snug">
                          {lang === "ml" ? exam.titleMl : exam.titleEn}
                        </h4>

                        <div className="mb-4 bg-slate-50 p-3 rounded-xl border border-slate-100">
                          <div className="flex items-center justify-between text-[11px] font-bold mb-1.5">
                            <span className="text-slate-500">
                              {lang === "ml" ? "നിലവിലെ ഘട്ടം (Live Status):" : "Current Stage:"}
                            </span>
                            <span className={isConfirmation ? "text-amber-600" : "text-indigo-600"}>
                              {lang === "ml"
                                ? EXAM_STAGES[exam.currentStage - 1]?.ml
                                : EXAM_STAGES[exam.currentStage - 1]?.en}
                            </span>
                          </div>

                          <div className="grid grid-cols-6 gap-1 mb-2">
                            {EXAM_STAGES.map((stage) => {
                              const isCompleted = stage.id < exam.currentStage;
                              const isCurrent = stage.id === exam.currentStage;
                              return (
                                <div
                                  key={stage.id}
                                  title={lang === "ml" ? stage.ml : stage.en}
                                  className={`h-2 rounded-full transition-all ${
                                    isCompleted
                                      ? "bg-emerald-500"
                                      : isCurrent
                                      ? isConfirmation
                                        ? "bg-amber-500"
                                        : "bg-indigo-600"
                                      : "bg-slate-200"
                                  }`}
                                />
                              );
                            })}
                          </div>

                          <p
                            className={`text-xs font-medium flex items-center gap-1.5 ${
                              isConfirmation ? "text-amber-700 font-bold" : "text-slate-600"
                            }`}
                          >
                            {isConfirmation && <AlertCircle className="w-3.5 h-3.5 shrink-0" />}
                            {lang === "ml" ? exam.stageNoteMl : exam.stageNoteEn}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 mb-4">
                          <div className="bg-slate-50 px-3 py-2 rounded-lg">
                            <span className="block text-[11px] text-slate-400">
                              {lang === "ml" ? "പ്രായപരിധി" : "Allowed Age"}
                            </span>
                            <span className="font-bold text-slate-800">
                              {exam.minAge} - {effectiveMaxAge} {lang === "ml" ? "വയസ്സ്" : "Yrs"}
                            </span>
                          </div>
                          <div className="bg-slate-50 px-3 py-2 rounded-lg">
                            <span className="block text-[11px] text-slate-400">
                              {lang === "ml" ? "ശമ്പളം" : "Salary"}
                            </span>
                            <span className="font-bold text-emerald-700">{exam.salary}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                        <button
                          onClick={() => handleWhatsAppShare(exam)}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition cursor-pointer"
                        >
                          {copiedId === exam.id ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Share2 className="w-3.5 h-3.5" />
                          )}
                          {lang === "ml" ? "WhatsApp ഷെയർ" : "Share"}
                        </button>

                        <button
                          onClick={() => setSelectedExam(exam)}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                        >
                          {lang === "ml" ? "വിശദാംശങ്ങൾ & അപേക്ഷ" : "Details & Apply"}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </>
      )}

      {selectedExam && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
            <div className="sticky top-0 bg-white px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 text-xs font-bold rounded-md bg-indigo-50 text-indigo-700">
                    {selectedExam.board}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {selectedExam.categoryNo}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-900 leading-snug">
                  {lang === "ml" ? selectedExam.titleMl : selectedExam.titleEn}
                </h3>
              </div>
              <button
                onClick={() => setSelectedExam(null)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 flex items-center gap-1 mb-0.5">
                    <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                    {lang === "ml" ? "അവസാന തീയതി" : "Last Date"}
                  </span>
                  <span className="font-extrabold text-rose-600 text-sm">
                    {selectedExam.lastDate}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 flex items-center gap-1 mb-0.5">
                    <Users className="w-3.5 h-3.5 text-indigo-600" />
                    {lang === "ml" ? "ഒഴിവുകൾ" : "Vacancies"}
                  </span>
                  <span className="font-extrabold text-slate-800 text-sm">
                    {selectedExam.vacancies}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block mb-0.5">
                    {lang === "ml" ? "പ്രായം കണക്കാക്കുന്ന തീയതി" : "Age Cutoff Date"}
                  </span>
                  <span className="font-bold text-slate-800">{selectedExam.ageCutoffDate}</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 block mb-0.5">
                    {lang === "ml" ? "നിങ്ങളുടെ പ്രായപരിധി" : "Your Max Age Limit"}
                  </span>
                  <span className="font-bold text-indigo-700">
                    {selectedExam.minAge} - {selectedExam.maxAgeGeneral + ageRelaxation}{" "}
                    {lang === "ml" ? "വയസ്സ്" : "Yrs"}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
                  <FileText className="w-3.5 h-3.5 text-indigo-600" />
                  {lang === "ml" ? "പ്രധാന വിവരങ്ങൾ & തിരഞ്ഞെടുപ്പ്" : "Key Highlights & Selection"}
                </h4>
                <ul className="space-y-2">
                  {(lang === "ml" ? selectedExam.highlightsMl : selectedExam.highlightsEn).map(
                    (point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-sm text-slate-700 bg-indigo-50/40 p-2.5 rounded-xl"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>
            </div>

            <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                onClick={() => handleWhatsAppShare(selectedExam)}
                className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-emerald-600" />
                {lang === "ml" ? "ഷെയർ ചെയ്യുക" : "Share"}
              </button>

              <a
                href={selectedExam.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-md transition"
              >
                {lang === "ml" ? "ഒഫീഷ്യൽ സൈറ്റിൽ അപേക്ഷിക്കാം" : "Apply on Official Portal"}
                <ExternalLink className="w-4 h-4" />
              </a>
              <Link
                 href={`/exam/${selectedExam.id}`}
                 className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 text-sm font-medium transition"
              >
                 {lang === "ml" ? "പൂർണ്ണ വിവരങ്ങൾ" : "Full Page"} →
                </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}