"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Menu,
  X,
  BookOpen,
  Trophy,
  FileText,
  History,
  Newspaper,
  Library,
  Calculator,
  Image as ImageIcon,
  Send,
  Globe,
} from "lucide-react";

type Props = {
  lang: "en" | "ml";
  setLang: (l: "en" | "ml") => void;
};

export default function SidebarDrawer({ lang, setLang }: Props) {
  const [open, setOpen] = useState(false);

  const studyItems = [
    {
      label: lang === "ml" ? "എക്സാംസ്" : "Exams",
      href: "/",
      icon: BookOpen,
      badge: "",
    },
    {
      label: lang === "ml" ? "ടെസ്റ്റ് സീരീസ്" : "Test Series",
      href: "/mock",
      icon: FileText,
      badge: "FREE",
    },
    {
      label: lang === "ml" ? "മുൻവർഷ ചോദ്യപേപ്പറുകൾ" : "Previous Year Papers",
      href: "/pyq",
      icon: History,
      badge: "",
    },
    {
      label: lang === "ml" ? "ജി.കെ & കറന്റ് അഫയേഴ്സ്" : "GK & Current Affairs",
      href: "/gk",
      icon: Newspaper,
      badge: "DAILY",
    },
    {
      label: lang === "ml" ? "ഡെയ്ലി ക്വിസ്" : "Daily Quiz",
      href: "/quiz",
      icon: Trophy,
      badge: "NEW",
    },
    {
      label: lang === "ml" ? "ബുക്സ് & നോട്സ്" : "Books",
      href: "/books",
      icon: Library,
      badge: "",
    },
  ];

  const toolItems = [
    {
      label: lang === "ml" ? "ഏജ് കാൽക്കുലേറ്റർ" : "Age Calculator",
      href: "/tools/age-calculator",
      icon: Calculator,
    },
    {
      label: lang === "ml" ? "ഫോട്ടോ & സൈൻ റീസൈസർ" : "Photo & Sign Resizer",
      href: "/tools/photo-resizer",
      icon: ImageIcon,
    },
  ];

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
      >
        <Menu className="h-6 w-6" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50"
          onClick={() => setOpen(false)}
        />
      )}
       <aside
         className={`fixed top-0 left-0 z-50 h-screen w-72 transform bg-white shadow-2xl transition-transform duration-300 dark:bg-gray-900 ${
         open ? "translate-x-0" : "-translate-x-full"
    }`}
>
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-800">
          <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
            ExamPulse
          </span>
          <button
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex h-[calc(100%-65px)] flex-col justify-between overflow-y-auto px-3 py-4">
          <div className="space-y-6">
            <div>
              <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                {lang === "ml" ? "എക്സാംസ് & ടെസ്റ്റ് സീരീസ്" : "Exams & Test Series"}
              </p>
              <nav className="space-y-1">
                {studyItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 dark:text-gray-200 dark:hover:bg-gray-800 dark:hover:text-indigo-400"
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </span>
                      {item.badge && (
                        <span className="rounded bg-green-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div>
              <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                {lang === "ml" ? "ടൂൾസ്" : "Tools"}
              </p>
              <nav className="space-y-1">
                {toolItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 dark:text-gray-200 dark:hover:bg-gray-800 dark:hover:text-indigo-400"
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>

          <div className="space-y-2 border-t border-gray-200 pt-4 dark:border-gray-800">
            <button
              onClick={() => setLang(lang === "ml" ? "en" : "ml")}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <Globe className="h-4 w-4 text-indigo-500" />
              {lang === "ml" ? "Switch to English" : "മലയാളത്തിലേക്ക് മാറ്റുക"}
            </button>

            <a
              href="https://t.me/YOUR_CHANNEL_LINK"
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-500 px-3 py-2.5 text-sm font-semibold text-white hover:bg-sky-600"
            >
              <Send className="h-4 w-4" />
              {lang === "ml" ? "ടെലിഗ്രാമിൽ ജോയിൻ ചെയ്യാം" : "Join Telegram"}
            </a>
          </div>
        </div>
      </aside>
    </>
  );
}