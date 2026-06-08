/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Language, Theme } from "../types";
import { translations } from "../translations";
import { 
  Workflow, 
  Settings, 
  Layers, 
  Send, 
  Check, 
  Copy, 
  Bot, 
  RefreshCw, 
  FileCode2 
} from "lucide-react";

interface WorkflowModuleProps {
  language: Language;
  theme: Theme;
}

export default function WorkflowModule({ language, theme }: WorkflowModuleProps) {
  const t = translations[language];
  const isRtl = language === "ar";

  const [prompt, setPrompt] = useState("");
  const [selectedServices, setSelectedServices] = useState<string[]>(["Telegram", "Gmail"]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [workflowOutput, setWorkflowOutput] = useState<string | null>(null);

  const availableServices = [
    "Telegram",
    "Gmail",
    "Google Sheets",
    "Discord",
    "Webhooks",
    "APIs / HTTP Node",
    "PostgreSQL Database"
  ];

  const handleToggleService = (service: string) => {
    setSelectedServices(prev => 
      prev.includes(service) 
      ? prev.filter(s => s !== service)
      : [...prev, service]
    );
  };

  const handleGenerateWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setErrorText(null);
    setWorkflowOutput(null);

    try {
      const response = await fetch("/api/generate-workflow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          services: selectedServices
        })
      });

      if (!response.ok) {
        const errObj = await response.json();
        throw new Error(errObj.error || "Workflow pipeline failed.");
      }

      const resData = await response.json();
      setWorkflowOutput(resData.workflow);
    } catch (e: any) {
      console.error(e);
      setErrorText(e.message || "Failed communicating with automation processor.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyWorkflow = () => {
    if (!workflowOutput) return;
    navigator.clipboard.writeText(workflowOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderWorkflowContent = (text: string) => {
    // Elegant splitting of json vs textual narrative
    const parts = text.split(/(```json[\s\S]*?```)/g);
    return parts.map((part, index) => {
      if (part.startsWith("```json")) {
        const jsonCode = part.replace("```json\n", "").replace("\n```", "");
        return (
          <div key={index} className="my-5 rounded-xl border border-slate-800 bg-slate-950 font-mono text-xs overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800 text-slate-400">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-450 flex items-center gap-1.5">
                <FileCode2 size={13} />
                <span>n8n JSON Blueprint (Copy-Pasteable Node)</span>
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(jsonCode);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="flex items-center gap-1.5 hover:text-white transition-all text-[11px]"
              >
                {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                <span>{copied ? t.copySuccess : t.copyButton}</span>
              </button>
            </div>
            <pre className="p-4 overflow-x-auto text-slate-200 text-left dir-ltr max-h-[300px] overflow-y-auto">
              <code>{jsonCode}</code>
            </pre>
          </div>
        );
      } else {
        return (
          <div key={index} className="prose dark:prose-invert text-sm leading-relaxed whitespace-pre-line text-slate-350 select-text">
            {part}
          </div>
        );
      }
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Control Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div className={`p-6 rounded-2xl border transition-all ${
            theme === "dark" 
            ? "bg-slate-900/40 border-slate-900 shadow-xl" 
            : "bg-white border-slate-200 shadow-md shadow-slate-100"
          }`}>
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg text-white">
                <Workflow size={18} />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.moduleN8N}</h2>
                <p className="text-xs text-slate-450">{t.n8nServicesLabel}</p>
              </div>
            </div>

            <form onSubmit={handleGenerateWorkflow} className="space-y-5">
              
              {/* Service Selection Tags */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-450 block">{t.n8nServicesLabel}</label>
                <p className="text-[10px] text-slate-500 block mb-2">{t.n8nServicesDesc}</p>
                <div className="flex flex-wrap gap-1.5">
                  {availableServices.map((service) => {
                    const isChecked = selectedServices.includes(service);
                    return (
                      <button
                        key={service}
                        type="button"
                        onClick={() => handleToggleService(service)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                          isChecked
                          ? "bg-indigo-600/10 border-indigo-500/50 text-indigo-400"
                          : "border-slate-800/10 text-slate-400 hover:border-slate-800/30"
                        }`}
                        id={`services-tag-${service.replace(/\s+/g, "-")}`}
                      >
                        {service}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Automation Prompt */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-450 block">{t.settingsTitle}</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g., When a webhook trigger receives database updates, verify if price exceeds 500, then dispatch summary Telegram cards and log in Google sheets..."
                  rows={4}
                  className={`w-full px-4 py-3 text-sm rounded-xl border outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all font-sans ${
                    theme === "dark"
                    ? "bg-slate-950 border-slate-800 text-white placeholder-slate-500"
                    : "bg-white border-slate-200 text-slate-850 placeholder-slate-400 focus:border-indigo-500"
                  }`}
                  disabled={loading}
                  id="workflow-prompt-textarea"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !prompt.trim()}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 text-sm"
                id="generate-workflow-btn"
              >
                {loading ? <RefreshCw size={16} className="animate-spin" /> : <Bot size={16} />}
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

        {/* Right Output Panel */}
        <div className="lg:col-span-7">
          <div className={`p-6 rounded-2xl border transition-all min-h-[500px] flex flex-col ${
            theme === "dark" ? "bg-slate-900/40 border-slate-900" : "bg-white border-slate-200 shadow-sm"
          }`}>
            <h3 className="text-sm font-bold text-indigo-500 uppercase tracking-widest border-b border-slate-800/10 pb-3 mb-4">{t.resultsTitle}</h3>

            <div className="flex-1">
              {loading && (
                <div className="h-full flex flex-col items-center justify-center text-center py-20 gap-3">
                  <RefreshCw size={36} className="animate-spin text-indigo-500" />
                  <p className="text-xs text-slate-400 font-mono tracking-widest uppercase">{t.loading}</p>
                </div>
              )}

              {!workflowOutput && !loading ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-20">
                  <Workflow size={44} className="text-slate-705 mb-3" />
                  <p className="text-xs font-mono text-slate-500">Automation specs pending query input.</p>
                </div>
              ) : (
                workflowOutput && (
                  <div className="space-y-4 animate-fade-in select-text">
                    {renderWorkflowContent(workflowOutput)}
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
