"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { Sparkles, ExternalLink, Calendar, Globe } from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface GKItem {
  id: number;
  date: string;
  category: string;
  state_name?: string;
  title_en: string;
  title_ml: string;
  summary_en: string;
  summary_ml: string;
  source?: string;
  source_url?: string;
}

const CATEGORIES = ["All", "State", "National", "International"];

export default function GKPage() {
  const [items, setItems] = useState<GKItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [lang, setLang] = useState<"en" | "ml">("en");

  useEffect(() => {
    async function fetchGK() {
      setLoading(true);

      // അവസാന 5 ദിവസത്തെ മാത്രം കാണിക്കുക
      const fiveDaysAgo = new Date();
      fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);
      const cutoffDate = fiveDaysAgo.toISOString().split("T")[0];

      const { data, error } = await supabase
        .from("current_affairs")
        .select("*")
        .gte("date", cutoffDate)
        .order("date", { ascending: false }) // പുതിയവ മുകളിൽ, പഴയവ താഴെ
        .order("id", { ascending: false });

      if (!error && data) {
        setItems(data as GKItem[]);
      }
      setLoading(false);
    }
    fetchGK();
  }, []);

  const filteredItems =
    selectedCategory === "All"
      ? items
      : items.filter(
          (item) =>
            item.category?.toLowerCase() === selectedCategory.toLowerCase()
        );

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-indigo-600" />
              GK &amp; Current Affairs
            </h1>
            <p className="text-slate-600 text-sm mt-1">
              Last 5 days of exam-oriented updates (newest first).
            </p>
          </div>

          {/* Language Toggle (English First) */}
          <div className="inline-flex items-center bg-white border border-slate-200 rounded-lg p-1 self-start">
            <Globe className="w-4 h-4 text-slate-400 mx-2" />
            <button
              onClick={() => setLang("en")}
              className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                lang === "en"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              English
            </button>
            <button
              onClick={() => setLang("ml")}
              className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                lang === "ml"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              മലയാളം
            </button>
          </div>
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

        {/* Content */}
        {loading ? (
          <div className="text-center py-12 text-slate-500 font-medium">
            Loading latest current affairs...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-slate-200 text-slate-500">
            No current affairs found for <strong>{selectedCategory}</strong>.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition"
              >
                {/* Badges & Date */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-bold">
                      <Sparkles className="w-3 h-3" />
                      {item.category}
                    </span>
                    {item.state_name && (
                      <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-xs font-bold">
                        {item.state_name}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-medium">
                    <Calendar className="w-3.5 h-3.5" />
                    {item.date}
                  </span>
                </div>

                {/* Title & Summary */}
                <h2 className="text-lg font-bold text-slate-900 mb-2">
                  {lang === "ml" ? item.title_ml : item.title_en}
                </h2>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {lang === "ml" ? item.summary_ml : item.summary_en}
                </p>

                {/* Source Footer */}
                {item.source && (
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">
                      Source:{" "}
                      <span className="font-bold text-slate-700">
                        {item.source}
                      </span>
                    </span>
                    {item.source_url && (
                      <a
                        href={item.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-indigo-600 font-bold hover:underline"
                      >
                        Read more
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}