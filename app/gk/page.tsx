"use client";

import React, { useState, useEffect, useMemo } from "react";
import SidebarDrawer from "@/components/sidebarDrawer";
import { supabase } from "@/lib/supabase";
import { Newspaper, Calendar, Sparkles } from "lucide-react";

interface GKItem {
  id: string;
  date: string;
  category: string;
  title_en: string;
  title_ml: string;
  summary_en: string;
  summary_ml: string;
}

const CATEGORIES = ["All", "Kerala", "India", "World", "Sports", "Economy"];

const FALLBACK_GK: GKItem[] = [
  {
    id: "sample-1",
    date: "2026-12-22",
    category: "Kerala",
    title_en: "Kerala PSC Daily Current Affairs Live",
    title_ml: "കേരള പി.എസ്.സി ഡെയ്‌ലി കറന്റ് അഫയേഴ്സ് ആരംഭിച്ചു",
    summary_en:
      "Daily curated Kerala, India, and World current affairs updates will appear here automatically every morning.",
    summary_ml:
      "ദിവസവും രാവിലെ കേരളം, ഇന്ത്യ, ലോകം എന്നീ വിഭാഗങ്ങളിലെ പ്രധാന ആനുകാലിക വിവരങ്ങൾ ഇവിടെ ഓട്ടോമാറ്റിക് ആയി അപ്‌ഡേറ്റ് ചെയ്യപ്പെടും.",
  },
];

export default function GKPage() {
  const [lang, setLang] = useState<"en" | "ml">("en");
  const [items, setItems] = useState<GKItem[]>(FALLBACK_GK);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadGK() {
      if (!supabase) {
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from("current_affairs")
        .select("*")
        .order("date", { ascending: false })
        .limit(50);

      if (!error && data && data.length > 0) {
        setItems(data);
      }
      setLoading(false);
    }
    loadGK();
  }, []);

  const filteredItems = useMemo(() => {
    if (selectedCategory === "All") return items;
    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <SidebarDrawer lang={lang} setLang={setLang} />
            <div>
              <h1 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-indigo-600" />
                {lang === "ml" ? "ജികെ & കറന്റ് അഫയേഴ്സ്" : "GK & Current Affairs"}
              </h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        <div className="flex gap-2 overflow-x-auto pb-3 mb-5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:border-indigo-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-500 text-sm font-medium">
            {lang === "ml" ? "ലോഡ് ചെയ്യുന്നു..." : "Loading latest updates..."}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
            {lang === "ml"
              ? "ഈ വിഭാഗത്തിൽ നിലവിൽ വിവരങ്ങളൊന്നുമില്ല."
              : "No updates found in this category yet."}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-indigo-300 transition"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-bold">
                    <Sparkles className="w-3 h-3" />
                    {item.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400 font-medium">
                    <Calendar className="w-3.5 h-3.5" />
                    {item.date}
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 mb-1.5">
                  {lang === "ml" ? item.title_ml : item.title_en}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {lang === "ml" ? item.summary_ml : item.summary_en}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}