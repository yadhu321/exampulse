"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  BookOpen,
  FileDown,
  Search,
  Globe,
  Layers,
  Tag,
} from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface StudyMaterial {
  id: number;
  title: string;
  subject: string;
  category: string;
  material_type: string;
  language: string;
  author_or_source?: string | null;
  pdf_url: string;
}

const SUBJECTS = [
  "All",
  "GK",
  "Maths",
  "Reasoning",
  "English",
  "Science",
  "Malayalam",
];

const CATEGORIES = ["All", "Kerala PSC", "SSC", "Banking", "UPSC", "General"];

export default function BooksPage() {
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function fetchMaterials() {
      setLoading(true);
      const { data, error } = await supabase
        .from("study_materials")
        .select("*")
        .order("id", { ascending: false });

      if (!error && data) {
        setMaterials(data as StudyMaterial[]);
      }
      setLoading(false);
    }
    fetchMaterials();
  }, []);

  const filtered = materials.filter((item) => {
    const matchSubject =
      selectedSubject === "All" ||
      item.subject.toLowerCase() === selectedSubject.toLowerCase();
    const matchCategory =
      selectedCategory === "All" ||
      item.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.author_or_source || "")
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
    return matchSubject && matchCategory && matchSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            Books &amp; Study Materials
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Free PDF notes, capsules, SCERT/NCERT books, and formula sheets.
          </p>
        </div>

        {/* Search & Exam Category Dropdown */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search books, notes, or source (e.g., SCERT, Polity)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "All" ? "All Exams" : cat}
              </option>
            ))}
          </select>
        </div>

        {/* Subject Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {SUBJECTS.map((subj) => (
            <button
              key={subj}
              onClick={() => setSelectedSubject(subj)}
              className={`px-4 py-2 rounded-full text-sm font-bold transition ${
                selectedSubject === subj
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              {subj}
            </button>
          ))}
        </div>

        {/* Materials Grid */}
        {loading ? (
          <div className="text-center py-12 text-slate-500 font-medium">
            Loading study materials...
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-500">
            No study materials found matching your filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  {/* Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-bold">
                        <Layers className="w-3 h-3" />
                        {item.subject}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-700 text-xs font-bold">
                        <Tag className="w-3 h-3" />
                        {item.material_type}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-medium">
                      <Globe className="w-3.5 h-3.5" />
                      {item.language}
                    </span>
                  </div>

                  {/* Title & Source */}
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-1">
                    {item.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium mb-4">
                    {item.category}
                    {item.author_or_source ? ` • ${item.author_or_source}` : ""}
                  </p>
                </div>

                {/* Action Button */}
                <div className="pt-3 border-t border-slate-100">
                  <a
                    href={item.pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs sm:text-sm font-bold hover:bg-indigo-700 transition"
                  >
                    <FileDown className="w-4 h-4" />
                    Open / Download PDF
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}