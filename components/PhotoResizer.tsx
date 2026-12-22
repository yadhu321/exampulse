"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Upload,
  Download,
  Image as ImageIcon,
  PenTool,
  CheckCircle2,
  User,
  Calendar,
  Sparkles,
  RefreshCw,
} from "lucide-react";

interface PhotoResizerProps {
  lang: "ml" | "en";
}

type PresetType = "psc-photo" | "psc-sign" | "ssc-photo" | "ssc-sign";

const PRESETS: Record<
  PresetType,
  {
    labelEn: string;
    labelMl: string;
    width: number;
    height: number;
    maxKb: number;
    defaultTextBar: boolean;
    hintEn: string;
    hintMl: string;
  }
> = {
  "psc-photo": {
    labelEn: "Kerala PSC Photo (150x200px, <30KB)",
    labelMl: "കേരള പി.എസ്.സി ഫോട്ടോ (പേരും തീയതിയും സഹിതം)",
    width: 150,
    height: 200,
    maxKb: 28,
    defaultTextBar: true,
    hintEn: "Automatically adds white strip at bottom with Name & Date (Mandatory for Thulasi)",
    hintMl: "തുളസി പ്രൊഫൈലിന് നിർബന്ധമായ പേരും തീയതിയും ഫോട്ടോയ്ക്ക് താഴെ തനിയെ ചേർക്കും",
  },
  "psc-sign": {
    labelEn: "Kerala PSC Signature (150x100px, <30KB)",
    labelMl: "കേരള പി.എസ്.സി ഒപ്പ് / Signature (150x100px)",
    width: 150,
    height: 100,
    maxKb: 28,
    defaultTextBar: false,
    hintEn: "Sign on plain white paper with black/blue pen, crop tightly and upload",
    hintMl: "വെള്ള പേപ്പറിൽ കറുപ്പ് അല്ലെങ്കിൽ നീല മഷി കൊണ്ട് ഒപ്പിട്ട ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുക",
  },
  "ssc-photo": {
    labelEn: "SSC / RRB Photo (200x230px, <50KB)",
    labelMl: "എസ്.എസ്.സി / റെയിൽവേ ഫോട്ടോ (200x230px)",
    width: 200,
    height: 230,
    maxKb: 45,
    defaultTextBar: false,
    hintEn: "Standard SSC/RRB dimensions (20KB - 50KB). Optional Name & Date bar",
    hintMl: "SSC, RRB പരീക്ഷകൾക്ക് ആവശ്യമായ 20KB - 50KB സൈസിലേക്ക് മാറ്റുന്നു",
  },
  "ssc-sign": {
    labelEn: "SSC / RRB Signature (140x60px, <20KB)",
    labelMl: "എസ്.എസ്.സി / റെയിൽവേ ഒപ്പ് / Signature (<20KB)",
    width: 140,
    height: 60,
    maxKb: 18,
    defaultTextBar: false,
    hintEn: "Compressed strictly under 20KB as required by SSC OTR portal",
    hintMl: "SSC പോർട്ടലിന് ആവശ്യമായ 20KB-യിൽ താഴെയുള്ള സൈസിലേക്ക് മാറ്റുന്നു",
  },
};

export default function PhotoResizer({ lang }: PhotoResizerProps) {
  const [preset, setPreset] = useState<PresetType>("psc-photo");
  const [imageSrc, setImageSrc] = useState<string | null>(null);
 const [candidateName, setCandidateName] = useState<string>("");
const [photoDate, setPhotoDate] = useState<string>("");

useEffect(() => {
  const today = new Date();
  const dd = String(today.getDate()).padStart(2, "0");
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const yyyy = today.getFullYear();
  setPhotoDate(`${dd}-${mm}-${yyyy}`); // നിങ്ങളുടെ പഴയ return ഫോർമാറ്റ് എന്തായിരുന്നോ അത് തന്നെ കൊടുക്കുക
}, []);
  const [includeTextBar, setIncludeTextBar] = useState<boolean>(true);
  const [outputDataUrl, setOutputDataUrl] = useState<string | null>(null);
  const [outputSizeKb, setOutputSizeKb] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Update text bar default when preset changes
  const handlePresetChange = (newPreset: PresetType) => {
    setPreset(newPreset);
    setIncludeTextBar(PRESETS[newPreset].defaultTextBar);
  };

  // Handle Image Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Process & Compress Image on Canvas
  const generateProcessedImage = useCallback(() => {
    if (!imageSrc || !canvasRef.current) return;

    const config = PRESETS[preset];
    const img = new window.Image();
    img.onload = () => {
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext("2d")!;

      canvas.width = config.width;
      canvas.height = config.height;

      // Fill clean white background first
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Reserve bottom strip if Name & Date is enabled
      const barHeight = includeTextBar ? Math.round(config.height * 0.22) : 0;
      const drawHeight = config.height - barHeight;

      // Center-crop ("cover") logic so face/signature never stretches
      const imgAspect = img.width / img.height;
      const targetAspect = config.width / drawHeight;

      let sx = 0,
        sy = 0,
        sWidth = img.width,
        sHeight = img.height;

      if (imgAspect > targetAspect) {
        sWidth = img.height * targetAspect;
        sx = (img.width - sWidth) / 2;
      } else {
        sHeight = img.width / targetAspect;
        sy = (img.height - sHeight) / 2;
      }

      ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, config.width, drawHeight);

      // Draw White Name & Date Strip at Bottom
      if (includeTextBar) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, drawHeight, config.width, barHeight);

        // Thin top border line for neatness
        ctx.strokeStyle = "#CBD5E1";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, drawHeight);
        ctx.lineTo(config.width, drawHeight);
        ctx.stroke();

        ctx.fillStyle = "#000000";
        ctx.textAlign = "center";

        const cleanName = (candidateName.trim() || "YOUR NAME").toUpperCase();
        const cleanDate = photoDate.trim() || "01-01-2026";

        // Auto-scale font size based on name length
        const nameFontSize = cleanName.length > 16 ? 9 : 10.5;
        ctx.font = `bold ${nameFontSize}px Arial, sans-serif`;
        ctx.fillText(cleanName, config.width / 2, drawHeight + barHeight * 0.44, config.width - 8);

        ctx.font = `bold 9.5px Arial, sans-serif`;
        ctx.fillText(cleanDate, config.width / 2, drawHeight + barHeight * 0.84, config.width - 8);
      }

      // Iteratively adjust JPEG quality to stay safely under maxKb
      let quality = 0.95;
      let dataUrl = canvas.toDataURL("image/jpeg", quality);
      let sizeKb = Math.round(((dataUrl.length * 3) / 4 / 1024) * 10) / 10;

      while (sizeKb > config.maxKb && quality > 0.25) {
        quality -= 0.05;
        dataUrl = canvas.toDataURL("image/jpeg", quality);
        sizeKb = Math.round(((dataUrl.length * 3) / 4 / 1024) * 10) / 10;
      }

      setOutputDataUrl(dataUrl);
      setOutputSizeKb(sizeKb);
    };
    img.src = imageSrc;
  }, [imageSrc, preset, candidateName, photoDate, includeTextBar]);

  useEffect(() => {
    generateProcessedImage();
  }, [generateProcessedImage]);

  const handleDownload = () => {
    if (!outputDataUrl) return;
    const link = document.createElement("a");
    link.href = outputDataUrl;
    link.download = `${preset}_${candidateName.trim().replace(/\s+/g, "_") || "ready"}.jpg`;
    link.click();
  };

  const currentConfig = PRESETS[preset];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Intro Banner */}
      <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-2xl p-6 mb-6 shadow-lg">
        <span className="inline-flex items-center gap-1.5 bg-white/10 text-amber-300 text-xs font-bold px-3 py-1 rounded-full mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          {lang === "ml" ? "100% സൗജന്യം • ഫോണിൽ തന്നെ ചെയ്യാം" : "100% Free • Processed Locally on Device"}
        </span>
        <h2 className="text-xl sm:text-2xl font-extrabold mb-1">
          {lang === "ml"
            ? "PSC / SSC ഫോട്ടോ & സിഗ്നേച്ചർ മേക്കർ"
            : "1-Click PSC / SSC Photo & Signature Maker"}
        </h2>
        <p className="text-indigo-200 text-xs sm:text-sm">
          {lang === "ml"
            ? "ഫോട്ടോയ്ക്ക് താഴെ പേരും തീയതിയും തനിയെ ചേർത്ത് 20KB - 30KB സൈസിൽ നിമിഷങ്ങൾക്കുള്ളിൽ ഡൗൺലോഡ് ചെയ്യാം."
            : "Automatically resize photos & signatures to exact KB limits with Name & Date printed at the bottom."}
        </p>
      </div>

      {/* Preset Selector Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        {(Object.keys(PRESETS) as PresetType[]).map((key) => {
          const item = PRESETS[key];
          const isSelected = preset === key;
          const isSign = key.includes("sign");
          return (
            <button
              key={key}
              onClick={() => handlePresetChange(key)}
              className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition cursor-pointer ${
                isSelected
                  ? "bg-indigo-50 border-indigo-600 ring-1 ring-indigo-600"
                  : "bg-white border-slate-200 hover:border-indigo-300"
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  isSelected ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                {isSign ? <PenTool className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
              </div>
              <div>
                <p className="text-xs sm:text-sm font-extrabold text-slate-900">
                  {lang === "ml" ? item.labelMl : item.labelEn}
                </p>
                <p className="text-[11px] text-slate-500">
                  {item.width}×{item.height} px • Max {item.maxKb} KB
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Editor Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm">
        {/* Left Controls (7 Cols) */}
        <div className="md:col-span-7 space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 font-medium">
            💡 {lang === "ml" ? currentConfig.hintMl : currentConfig.hintEn}
          </div>

          {/* Step 1: Upload Image */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {lang === "ml" ? "1. ഫോട്ടോ അല്ലെങ്കിൽ ഒപ്പ് തിരഞ്ഞെടുക്കുക" : "1. Upload Photo or Signature"}
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-6 px-4 border-2 border-dashed border-indigo-300 hover:border-indigo-600 bg-indigo-50/40 rounded-xl flex flex-col items-center justify-center gap-2 text-indigo-700 transition cursor-pointer"
            >
              <Upload className="w-6 h-6" />
              <span className="text-sm font-bold">
                {imageSrc
                  ? lang === "ml"
                    ? "മറ്റൊരു ഫോട്ടോ മാറ്റാൻ ക്ലിക്ക് ചെയ്യുക"
                    : "Click to Change Image"
                  : lang === "ml"
                  ? "ഗാലറിയിൽ നിന്ന് ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുക"
                  : "Select Image from Gallery / Computer"}
              </span>
              <span className="text-[11px] text-slate-500">JPG, PNG, WEBP Supported</span>
            </button>
          </div>

          {/* Toggle Name & Date Strip */}
          {!preset.includes("sign") && (
            <div className="pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeTextBar}
                  onChange={(e) => setIncludeTextBar(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-xs sm:text-sm font-bold text-slate-800">
                  {lang === "ml"
                    ? "ഫോട്ടോയ്ക്ക് താഴെ പേരും തീയതിയും ചേർക്കുക (Kerala PSC)"
                    : "Print Name & Date at bottom of photo"}
                </span>
              </label>
            </div>
          )}

          {/* Name & Date Inputs */}
          {includeTextBar && !preset.includes("sign") && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="flex items-center gap-1 text-xs font-bold text-slate-600 mb-1">
                  <User className="w-3.5 h-3.5 text-indigo-600" />
                  {lang === "ml" ? "ഉദ്യോഗാർത്ഥിയുടെ പേര്" : "Candidate Name"}
                </label>
                <input
                  type="text"
                  placeholder="e.g. YADHU KRISHNAN S"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 uppercase"
                />
              </div>

              <div>
                <label className="flex items-center gap-1 text-xs font-bold text-slate-600 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                  {lang === "ml" ? "ഫോട്ടോ എടുത്ത തീയതി" : "Date of Photo"}
                </label>
                <input
                  type="text"
                  placeholder="DD-MM-YYYY"
                  value={photoDate}
                  onChange={(e) => setPhotoDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* Right Preview & Download (5 Cols) */}
        <div className="md:col-span-5 flex flex-col items-center justify-center bg-slate-50 rounded-2xl p-5 border border-slate-200">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            {lang === "ml" ? "ലൈവ് പ്രിവ്യൂ (Live Preview)" : "Live Output Preview"}
          </span>

          {/* Hidden working canvas */}
          <canvas ref={canvasRef} className="hidden" />

          {outputDataUrl ? (
            <>
              <div className="p-2 bg-white rounded-xl shadow-md border border-slate-300 mb-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={outputDataUrl}
                  alt="Processed Output"
                  style={{
                    width: `${currentConfig.width}px`,
                    height: `${currentConfig.height}px`,
                  }}
                  className="object-contain"
                />
              </div>

              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full mb-4">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>
                  {currentConfig.width}×{currentConfig.height}px • {outputSizeKb} KB (Ready!)
                </span>
              </div>

              <button
                onClick={handleDownload}
                className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-md transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                {lang === "ml" ? "ഫോട്ടോ ഡൗൺലോഡ് ചെയ്യുക" : "Download Ready JPG"}
              </button>
            </>
          ) : (
            <div className="text-center py-8 px-4 text-slate-400">
              <RefreshCw className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-xs font-medium">
                {lang === "ml"
                  ? "ഇടതുവശത്ത് നിന്ന് ഒരു ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുമ്പോൾ ഇവിടെ പ്രിവ്യൂ കാണാം"
                  : "Upload an image on the left to preview exact PSC/SSC output"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}