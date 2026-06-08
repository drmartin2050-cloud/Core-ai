/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Language, Theme, GitHubRepoInfo } from "../types";
import { translations } from "../translations";
import { 
  Github, 
  Search, 
  Star, 
  GitFork, 
  FileLock2, 
  Code2, 
  Activity, 
  Eye, 
  RefreshCw, 
  FileText 
} from "lucide-react";

interface GitHubModuleProps {
  language: Language;
  theme: Theme;
}

export default function GitHubModule({ language, theme }: GitHubModuleProps) {
  const t = translations[language];
  const isRtl = language === "ar";

  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [repoInfo, setRepoInfo] = useState<GitHubRepoInfo | null>(null);
  const [reportText, setReportText] = useState<string | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl.trim()) return;

    setLoading(true);
    setErrorText(null);
    setRepoInfo(null);
    setReportText(null);

    try {
      const response = await fetch("/api/analyze-repo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl: repoUrl.trim() })
      });

      if (!response.ok) {
        const errObj = await response.json();
        throw new Error(errObj.error || "Failed loading github analyzer connection.");
      }

      const resData = await response.json();
      if (resData.success) {
        setRepoInfo(resData.repoInfo);
        setReportText(resData.report);
      } else {
        throw new Error("Repository analysis was not completed successfully.");
      }
    } catch (e: any) {
      console.error(e);
      setErrorText(e.message || "Failed processing remote repository. Make sure URL is correct and public.");
    } finally {
      setLoading(false);
    }
  };

  const renderReportContent = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, index) => {
      if (line.startsWith("# ")) {
        return <h1 key={index} className="text-xl font-bold mt-6 mb-3 border-b pb-1 text-indigo-500">{line.replace("# ", "")}</h1>;
      } else if (line.startsWith("## ")) {
        return <h2 key={index} className="text-lg font-bold mt-4 mb-2 text-indigo-400">{line.replace("## ", "")}</h2>;
      } else if (line.startsWith("### ")) {
        return <h3 key={index} className="text-base font-semibold mt-3 mb-1 text-slate-250">{line.replace("### ", "")}</h3>;
      } else if (line.startsWith("- ")) {
        return <li key={index} className="ms-4 list-disc text-sm my-1 leading-relaxed">{line.replace("- ", "")}</li>;
      } else {
        return <p key={index} className="text-sm leading-relaxed my-2">{line}</p>;
      }
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Search Submission Input Bar */}
      <div className={`p-6 rounded-2xl border transition-all ${
        theme === "dark" 
        ? "bg-slate-900/40 border-slate-900 shadow-xl" 
        : "bg-white border-slate-200 shadow-md shadow-slate-100"
      }`}>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg text-white">
            <Github size={18} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.moduleGitHub}</h2>
            <p className="text-xs text-slate-450">{t.appDescription.substring(0, 100)}...</p>
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder={t.gitHubPlaceholder}
            className={`flex-1 px-4 py-2.5 text-sm rounded-xl border transition-all outline-none focus:ring-2 focus:ring-indigo-500/30 font-sans ${
              theme === "dark"
              ? "bg-slate-950 border-slate-800 text-white placeholder-slate-500"
              : "bg-white border-slate-200 text-slate-800 placeholder-slate-400 focus:border-indigo-500"
            }`}
            disabled={loading}
            id="github-url-input"
          />

          <button
            type="submit"
            disabled={loading || !repoUrl.trim()}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition-all font-semibold shadow-lg shadow-indigo-600/30 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 text-sm shrink-0"
            id="github-analyze-submit-btn"
          >
            {loading ? <RefreshCw size={16} className="animate-spin" /> : <Search size={16} />}
            <span>{t.gitHubAnalyzeBtn}</span>
          </button>
        </form>

        {errorText && (
          <div className="p-4 mt-4 rounded-xl border border-rose-900/30 bg-rose-950/10 text-rose-400 text-xs shadow-sm">
            <strong>{t.errorTitle}:</strong> {errorText}
          </div>
        )}
      </div>

      {loading && (
        <div className={`p-12 text-center rounded-2xl border flex flex-col items-center justify-center gap-4 ${
          theme === "dark" ? "bg-slate-900/10 border-slate-900" : "bg-white border-slate-105"
        }`}>
          <RefreshCw size={36} className="animate-spin text-indigo-500" />
          <p className="text-sm text-slate-400">{t.loading}</p>
        </div>
      )}

      {/* Stats UI and Repo details */}
      {repoInfo && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
          {/* Metadata Sidebar Card */}
          <div className={`p-6 rounded-2xl border transition-all md:col-span-1 flex flex-col gap-5 ${
            theme === "dark" ? "bg-slate-900/40 border-slate-900" : "bg-white border-slate-200"
          }`}>
            <h3 className="text-sm font-bold text-indigo-500 uppercase tracking-widest">{t.gitHubRepoStats}</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-active/5 pb-2">
                <span className="flex items-center gap-2 text-xs text-slate-400">
                  <Activity size={14} />
                  <span>{language === "ar" ? "الاسم" : "Project"}</span>
                </span>
                <span className="text-sm font-bold font-mono">{repoInfo.name}</span>
              </div>

              <div className="flex items-center justify-between border-b border-active/5 pb-2">
                <span className="flex items-center gap-2 text-xs text-slate-400">
                  <Star size={14} className="text-amber-400" />
                  <span>{t.gitHubStars}</span>
                </span>
                <span className="text-sm font-bold font-mono">{repoInfo.stars}</span>
              </div>

              <div className="flex items-center justify-between border-b border-active/5 pb-2">
                <span className="flex items-center gap-2 text-xs text-slate-400">
                  <GitFork size={14} className="text-blue-400" />
                  <span>{t.gitHubForks}</span>
                </span>
                <span className="text-sm font-bold font-mono">{repoInfo.forks}</span>
              </div>

              <div className="flex items-center justify-between border-b border-active/5 pb-2">
                <span className="flex items-center gap-2 text-xs text-slate-400">
                  <FileLock2 size={14} className="text-emerald-400" />
                  <span>{t.gitHubLicense}</span>
                </span>
                <span className="text-xs font-semibold">{repoInfo.license || "None"}</span>
              </div>
            </div>

            {/* Languages breakdown block */}
            <div className="mt-2 space-y-3">
              <h4 className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                <Code2 size={13} />
                <span>{t.gitHubLanguages}</span>
              </h4>
              <div className="space-y-2">
                {Object.entries(repoInfo.languages).length > 0 ? (
                  Object.entries(repoInfo.languages).slice(0, 4).map(([lang, bytes]) => {
                    return (
                      <div key={lang} className="space-y-1">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-slate-300 font-semibold">{lang}</span>
                          <span className="text-slate-450">{bytes.toLocaleString()} B</span>
                        </div>
                        <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500" style={{ width: "65%" }}></div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-slate-500 font-mono">No data collected</p>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Report Stage */}
          <div className={`p-8 rounded-2xl border transition-all md:col-span-2 ${
            theme === "dark" ? "bg-slate-900/20 border-slate-900" : "bg-white border-slate-200"
          }`}>
            <div className="flex items-center gap-2.5 mb-6 border-b border-slate-800/10 pb-4">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg text-white">
                <FileText size={18} />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{t.gitHubReportTitle}</h3>
            </div>

            <div className="prose dark:prose-invert max-w-none text-slate-350 select-text">
              {reportText ? renderReportContent(reportText) : (
                <p className="text-sm text-slate-500 font-mono italic">Report pending analysis generation.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
