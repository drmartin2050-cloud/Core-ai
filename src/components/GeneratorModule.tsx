/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Language, Theme } from "../types";
import { translations } from "../translations";
import { 
  Code, 
  Layers, 
  Sparkles, 
  Eye, 
  Terminal, 
  Copy, 
  Check, 
  Play, 
  Settings, 
  Laptop, 
  RefreshCw 
} from "lucide-react";

interface GeneratorModuleProps {
  language: Language;
  theme: Theme;
  mode: "html" | "react";
}

export default function GeneratorModule({ language, theme, mode }: GeneratorModuleProps) {
  const t = translations[language];
  const isRtl = language === "ar";
  
  const [prompt, setPrompt] = useState("");
  const [componentName, setComponentName] = useState("InteractiveChart");
  const [templateType, setTemplateType] = useState("Landing Page");
  const [visualVibe, setVisualVibe] = useState("Premium Glassmorphism Dark");
  
  const [loading, setLoading] = useState(false);
  const [codeOutput, setCodeOutput] = useState("");
  const [activeTab, setActiveTab] = useState<"preview" | "code">("code");
  const [copied, setCopied] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setErrorText(null);
    setCodeOutput("");

    const targetUrl = mode === "html" ? "/api/generate-html" : "/api/generate-react";
    const payload = {
      prompt: prompt.trim(),
      details: mode === "html" 
        ? { type: templateType, vibe: visualVibe }
        : { componentName: componentName.trim() }
    };

    try {
      const response = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errObj = await response.json();
        throw new Error(errObj.error || "Generation endpoint failure.");
      }

      const data = await response.json();
      
      // Clean up markdown block wraps representing code if present
      let finalCode = data.code || "";
      if (finalCode.includes("```")) {
        const matches = finalCode.match(/```[a-zA-Z]*\n([\s\S]*?)```/);
        if (matches && matches[1]) {
          finalCode = matches[1];
        }
      }
      
      setCodeOutput(finalCode);
      // Auto toggle to code tab for React, or preview tab for HTML
      setActiveTab(mode === "html" ? "preview" : "code");
    } catch (e: any) {
      console.error(e);
      setErrorText(e.message || "Failed client query orchestration.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(codeOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Safe wrapper representing iframe data blob
  const getIframeSource = () => {
    if (!codeOutput) return "";
    const blob = new Blob([codeOutput], { type: "text/html;charset=utf-8" });
    return URL.createObjectURL(blob);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Controller Inputs */}
        <div className="lg:col-span-5 space-y-6">
          <div className={`p-6 rounded-2xl border transition-all ${
            theme === "dark" 
            ? "bg-slate-900/40 border-slate-900 shadow-xl" 
            : "bg-white border-slate-200 shadow-md shadow-slate-100"
          }`}>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg text-white">
                {mode === "html" ? <Code size={18} /> : <Layers size={18} />}
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {mode === "html" ? t.moduleHtml : t.moduleReact}
                </h2>
                <p className="text-xs text-slate-450">
                  {mode === "html" ? t.htmlTypeLabel : t.reactComponentNameLabel}
                </p>
              </div>
            </div>

            <form onSubmit={handleGenerate} className="space-y-5">
              
              {/* Conditional parameters fields depending on mode */}
              {mode === "html" ? (
                <>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 block">{t.htmlTypeLabel}</label>
                    <select
                      value={templateType}
                      onChange={(e) => setTemplateType(e.target.value)}
                      className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none font-sans ${
                        theme === "dark" ? "bg-slate-950 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-800"
                      }`}
                      id="html-type-select"
                    >
                      <option value="Landing Page">{t.htmlLandingPage}</option>
                      <option value="Analytics Dashboard">{t.htmlDashboard}</option>
                      <option value="Multi-step Form">{t.htmlAdminPanel}</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 block">{t.htmlVibeLabel}</label>
                    <select
                      value={visualVibe}
                      onChange={(e) => setVisualVibe(e.target.value)}
                      className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none font-sans ${
                        theme === "dark" ? "bg-slate-950 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-800"
                      }`}
                      id="html-vibe-select"
                    >
                      <option value="Premium Glassmorphism Dark">{t.htmlModernDark}</option>
                      <option value="Clean Minimalist LightStyle">{t.htmlCleanLight}</option>
                      <option value="Retro Neon Cyberpunk Style">{t.htmlRetroCyber}</option>
                    </select>
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 block">{t.reactComponentNameLabel}</label>
                  <input
                    type="text"
                    value={componentName}
                    onChange={(e) => setComponentName(e.target.value)}
                    placeholder="e.g. ActivityChartsBox"
                    className={`w-full px-4 py-2 text-sm rounded-xl border outline-none font-mono ${
                      theme === "dark" ? "bg-slate-950 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-850"
                    }`}
                    id="react-name-input"
                  />
                  <span className="text-[10px] text-slate-400 block">{t.reactPromptHelper}</span>
                </div>
              )}

              {/* Requirement prompt */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 block">{t.settingsTitle}</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={mode === "html" 
                    ? "e.g., A developers agency page explaining AI coding solutions with pricing list, RTL config..."
                    : "e.g., A multi-tab filter lists representing developer task columns..."
                  }
                  rows={4}
                  className={`w-full px-4 py-3 text-sm rounded-xl border outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-sans ${
                    theme === "dark"
                    ? "bg-slate-950 border-slate-800 text-white placeholder-slate-500"
                    : "bg-white border-slate-200 text-slate-850 placeholder-slate-400 focus:border-indigo-500"
                  }`}
                  disabled={loading}
                  id="generator-requirement-prompt"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !prompt.trim()}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 text-sm"
                id="generator-action-btn"
              >
                {loading ? <RefreshCw size={16} className="animate-spin" /> : <Sparkles size={16} />}
                <span>{t.submitButton}</span>
              </button>
            </form>

            {errorText && (
              <div className="p-4 mt-4 rounded-xl border border-rose-900/30 bg-rose-950/10 text-rose-400 text-xs">
                <strong>{t.errorTitle}:</strong> {errorText}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Result Playground */}
        <div className="lg:col-span-7 space-y-4">
          <div className={`p-4 rounded-2xl border flex flex-col h-[600px] transition-all overflow-hidden ${
            theme === "dark" ? "bg-slate-900/40 border-slate-900" : "bg-white border-slate-200 shadow-sm"
          }`}>
            {/* Workbench Header Options */}
            <div className="flex items-center justify-between border-b pb-3 mb-4 border-slate-800/10">
              <div className="flex bg-slate-850 p-1.5 rounded-xl border border-slate-800/50">
                {/* HTML generator supports Preview Frame, React only displays source code */}
                {mode === "html" && (
                  <button
                    onClick={() => setActiveTab("preview")}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      activeTab === "preview"
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-white"
                    }`}
                    id="preview-tab-btn"
                  >
                    <Eye size={14} />
                    <span>{t.htmlPreviewTab}</span>
                  </button>
                )}
                
                <button
                  onClick={() => setActiveTab("code")}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === "code"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-white"
                  }`}
                  id="code-tab-btn"
                >
                  <Terminal size={14} />
                  <span>{t.htmlCodeTab}</span>
                </button>
              </div>

              {codeOutput && (
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                  id="copy-code-action-btn"
                >
                  {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                  <span>{copied ? t.copySuccess : t.copyButton}</span>
                </button>
              )}
            </div>

            {/* Stage Body */}
            <div className="flex-1 min-h-0 bg-slate-950 rounded-xl overflow-hidden relative">
              {loading && (
                <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs flex flex-col gap-3 justify-center items-center text-center z-20">
                  <RefreshCw size={36} className="animate-spin text-indigo-500" />
                  <span className="text-xs text-indigo-450 font-mono tracking-widest uppercase">{t.loading}</span>
                </div>
              )}

              {!codeOutput && !loading ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8">
                  <Laptop size={44} className="text-slate-700 mb-3" />
                  <p className="text-sm font-mono text-slate-500">{t.resultsTitle}</p>
                </div>
              ) : (
                <>
                  {mode === "html" && activeTab === "preview" ? (
                    <iframe
                      src={getIframeSource()}
                      className="w-full h-full border-none bg-white"
                      title="Generated sandbox page template"
                      sandbox="allow-scripts"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <pre className="p-6 h-full overflow-y-auto text-xs font-mono text-slate-200 text-left dir-ltr selection:bg-indigo-500/40">
                      <code>{codeOutput}</code>
                    </pre>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
