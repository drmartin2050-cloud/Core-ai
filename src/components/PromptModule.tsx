/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Language, Theme } from "../types";
import { translations } from "../translations";
import { 
  Cpu, 
  Settings, 
  Sparkles, 
  Check, 
  Copy, 
  RefreshCw, 
  Layout, 
  Users 
} from "lucide-react";

interface PromptModuleProps {
  language: Language;
  theme: Theme;
}

export default function PromptModule({ language, theme }: PromptModuleProps) {
  const t = translations[language];
  const isRtl = language === "ar";

  const [rawPrompt, setRawPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [reportOutput, setReportOutput] = useState<string | null>(null);

  const handleOptimizePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawPrompt.trim()) return;

    setLoading(true);
    setErrorText(null);
    setReportOutput(null);

    try {
      const response = await fetch("/api/optimize-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawPrompt: rawPrompt.trim() })
      });

      if (!response.ok) {
        const errObj = await response.json();
        throw new Error(errObj.error || "Failed raw optimization process.");
      }

      const resData = await response.json();
      setReportOutput(resData.report);
    } catch (e: any) {
      console.error(e);
      setErrorText(e.message || "Failed optimizing model instructions.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyReport = () => {
    if (!reportOutput) return;
    navigator.clipboard.writeText(reportOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderReportContent = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, index) => {
      if (line.startsWith("# ")) {
        return <h1 key={index} className="text-lg font-bold mt-6 mb-3 border-b pb-1 text-indigo-500">{line.replace("# ", "")}</h1>;
      } else if (line.startsWith("## ")) {
        return <h2 key={index} className="text-sm font-bold mt-4 mb-2 text-indigo-400">{line.replace("## ", "")}</h2>;
      } else if (line.startsWith("- ")) {
        return <li key={index} className="ms-4 list-disc text-xs my-1 leading-relaxed text-slate-350">{line.replace("- ", "")}</li>;
      } else if (line.startsWith("```")) {
        // Simple visual accent block for inside report instructions
        if (line.trim() === "```" || line.startsWith("```html") || line.startsWith("```json") || line.startsWith("```ts")) return null;
        return <pre key={index} className="p-3 my-2 bg-slate-950 rounded-lg text-xs font-mono font-bold text-left dir-ltr border border-slate-900 leading-relaxed text-indigo-400">{line.replace("```", "")}</pre>;
      } else {
        return <p key={index} className="text-xs leading-relaxed my-2 text-slate-400">{line}</p>;
      }
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Inputs Setup */}
        <div className="lg:col-span-5 space-y-6">
          <div className={`p-6 rounded-xl border transition-all ${
            theme === "dark" 
            ? "bg-slate-900/40 border-slate-900 shadow-xl" 
            : "bg-white border-slate-200 shadow-md shadow-slate-100"
          }`}>
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg text-white">
                <Cpu size={18} />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.modulePrompt}</h2>
                <p className="text-xs text-slate-450">{t.promptOriginal}</p>
              </div>
            </div>

            <form onSubmit={handleOptimizePrompt} className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 block">{t.promptOriginal}</label>
                <textarea
                  value={rawPrompt}
                  onChange={(e) => setRawPrompt(e.target.value)}
                  placeholder="e.g. Write a python script to pull exchange rates from an API and send a slack ping"
                  rows={6}
                  className={`w-full px-4 py-3 text-sm rounded-xl border outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-sans ${
                    theme === "dark"
                    ? "bg-slate-950 border-slate-800 text-white placeholder-slate-500"
                    : "bg-white border-slate-200 text-slate-850 placeholder-slate-400 focus:border-indigo-500"
                  }`}
                  disabled={loading}
                  id="raw-prompt-textarea"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !rawPrompt.trim()}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 text-sm"
                id="optimize-prompt-action"
              >
                {loading ? <RefreshCw size={16} className="animate-spin" /> : <Sparkles size={16} />}
                <span>{t.promptOptimizeBtn}</span>
              </button>
            </form>

            {errorText && (
              <div className="p-4 mt-4 rounded-xl border border-rose-900/30 bg-rose-950/10 text-rose-400 text-xs">
                <strong>{t.errorTitle}:</strong> {errorText}
              </div>
            )}
          </div>
        </div>

        {/* Right Output Dashboard */}
        <div className="lg:col-span-7">
          <div className={`p-6 rounded-xl border transition-all min-h-[500px] flex flex-col ${
            theme === "dark" ? "bg-slate-900/40 border-slate-900" : "bg-white border-slate-200 shadow-sm"
          }`}>
            <div className="flex justify-between items-center border-b border-slate-800/10 pb-3 mb-4">
              <h3 className="text-sm font-bold text-indigo-500 uppercase tracking-widest">{t.promptOptimized}</h3>
              {reportOutput && (
                <button
                  onClick={handleCopyReport}
                  className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                  id="copy-optimized-prompt-btn"
                >
                  {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                  <span>{copied ? t.copySuccess : t.copyButton}</span>
                </button>
              )}
            </div>

            <div className="flex-1">
              {loading && (
                <div className="h-full flex flex-col items-center justify-center text-center py-20 gap-3">
                  <RefreshCw size={36} className="animate-spin text-indigo-500" />
                  <p className="text-xs text-slate-400 font-mono tracking-widest uppercase">{t.loading}</p>
                </div>
              )}

              {!reportOutput && !loading ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-20">
                  <Layout size={44} className="text-slate-705 mb-3" />
                  <p className="text-xs font-mono text-slate-500">Engineered prompt instructions will appear here.</p>
                </div>
              ) : (
                reportOutput && (
                  <div className="space-y-4 animate-fade-in select-text">
                    {renderReportContent(reportOutput)}
                  </div>
                )
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
