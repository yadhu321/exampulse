"use client";

import React, { useState } from "react";
import SidebarDrawer from "@/components/sidebarDrawer";
import AgeCalculator from "@/components/AgeCalculator";

export default function AgeCalculatorPage() {
  const [lang, setLang] = useState<"en" | "ml">("en");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          <SidebarDrawer lang={lang} setLang={setLang} />
          <h1 className="font-extrabold text-lg text-slate-900">
            {lang === "ml" ? "ഏജ് കാൽക്കുലേറ്റർ" : "Age Calculator"}
          </h1>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-6">
        <AgeCalculator lang={lang} />
      </main>
    </div>
  );
}