"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  FileText,
  KeyRound,
  Search,
  Calendar,
  Globe,
  BookOpen,
} from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface PYQPaper {
  id: number;
  title: string;
  exam_name: string;
  category: string;
  year: number;
  language: string;
  pdf_url: string;
  answer_key_url?: string | null;
}

const CATEGORIES = ["All", "Kerala PSC", "SSC", "Banking", "UPSC", "Railway"];

export default function PYQPage() {
  const [papers, setPapers] = useState<PYQPaper[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedYear, setSelectedYear] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function fetchPapers() {
      setLoading(true);
      const { data, error } = await supabase
        .from("pyq_papers")
        .select("*")
        .order("year", { ascending: false })
        .order("id", { ascending: false });

      if (!error && data) {
        setPapers(data as PYQPaper[]);
      }
      setLoading(false);
    }
    fetchPapers();
  }, []);

  const years = [
    "All",
    ...Array.from(new Set(papers.map((p) => String(p.year)))).sort(
      (a, b) => Number(b) - Number(a)
    ),
  ];

  const filteredPapers = papers.filter((paper) => {
    const matchCategory =
      selectedCategory === "All" ||
      paper.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchYear =
      selectedYear === "All" || String(paper.year) === selectedYear;
    const matchSearch =
      paper.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      paper.exam_name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchYear && matchSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            Previous Year Papers (PYQ)
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Download previous year question papers along with official answer keys.
          </p>
        </div>

        {/* Search & Year Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search exam or paper (e.g., LDC, SSC CGL)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year === "All" ? "All Years" : year}
              </option>
            ))}
          </select>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-bold transition ${
                selectedCategory === cat
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Papers List */}
        {loading ? (
          <div className="text-center py-12 text-slate-500 font-medium">
            Loading question papers...
          </div>
        ) : filteredPapers.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-500">
            No question papers found matching your filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPapers.map((paper) => (
              <div
                key={paper.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  {/* Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-bold">
                      {paper.category}
                    </span>
                    <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {paper.year}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Globe className="w-3.5 h-3.5" />
                        {paper.language}
                      </span>
                    </div>
                  </div>

                  {/* Title & Exam Name */}
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-1">
                    {paper.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium mb-4">
                    {paper.exam_name}
                  </p>
                </div>

                {/* Action Buttons: Question Paper + Answer Key */}
                <div className="flex flex-wrap gap-2.5 pt-3 border-t border-slate-100">
                  <a
                    href={paper.pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs sm:text-sm font-bold hover:bg-indigo-700 transition"
                  >
                    <FileText className="w-4 h-4" />
                    Question Paper
                  </a>

                  {paper.answer_key_url ? (
                    <a
                      href={paper.answer_key_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs sm:text-sm font-bold hover:bg-emerald-700 transition"
                    >
                      <KeyRound className="w-4 h-4" />
                      Answer Key
                    </a>
                  ) : (
                    <span className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 text-slate-400 text-xs sm:text-sm font-bold cursor-not-allowed">
                      <KeyRound className="w-4 h-4" />
                      Key Coming Soon
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}