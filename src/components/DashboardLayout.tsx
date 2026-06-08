/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { ReactNode } from "react";
import { ActiveModule, Language, Theme } from "../types";
import { translations } from "../translations";
import { 
  MessageSquare, 
  Github, 
  Code, 
  Layers, 
  Workflow, 
  Cpu, 
  ShieldAlert, 
  Languages, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  Terminal
} from "lucide-react";

interface DashboardLayoutProps {
  children: ReactNode;
  activeModule: ActiveModule;
  setActiveModule: (module: ActiveModule) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

export default function DashboardLayout({
  children,
  activeModule,
  setActiveModule,
  language,
  setLanguage,
  theme,
  setTheme,
}: DashboardLayoutProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const t = translations[language];
  const isRtl = language === "ar";

  const navigationItems = [
    { id: "chat" as ActiveModule, label: t.moduleChat, icon: MessageSquare },
    { id: "github" as ActiveModule, label: t.moduleGitHub, icon: Github },
    { id: "html" as ActiveModule, label: t.moduleHtml, icon: Code },
    { id: "react" as ActiveModule, label: t.moduleReact, icon: Layers },
    { id: "n8n" as ActiveModule, label: t.moduleN8N, icon: Workflow },
    { id: "prompt" as ActiveModule, label: t.modulePrompt, icon: Cpu },
    { id: "review" as ActiveModule, label: t.moduleCodeReview, icon: ShieldAlert },
  ];

  const handleLanguageToggle = () => {
    setLanguage(language === "ar" ? "en" : "ar");
  };

  const handleThemeToggle = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <div 
      className={`min-h-screen font-sans transition-colors duration-200 ${
        theme === "dark" ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-800"
      }`}
      dir={isRtl ? "rtl" : "ltr"}
      style={{
        fontFamily: isRtl ? "'Cairo', sans-serif" : "'Inter', sans-serif"
      }}
    >
      {/* Header Banner */}
      <header className={`border-b backdrop-blur-md sticky top-0 z-40 transition-colors duration-200 ${
        theme === "dark" ? "bg-slate-900/85 border-slate-800" : "bg-white/85 border-slate-200"
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className={`p-2 rounded-lg md:hidden hover:bg-slate-800/10 ${theme === "dark" ? "text-slate-350 hover:bg-slate-800" : "text-slate-600 hover:bg-slate-200"}`}
              id="sidebar-toggle-btn"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-indigo-600 rounded-lg text-white shadow-lg shadow-indigo-600/30">
                <Terminal size={22} />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-indigo-500 to-cyan-400 bg-clip-text text-transparent">
                  {t.appName}
                </h1>
                <p className="text-[10px] text-slate-400 font-mono hidden sm:block">
                  v1.0.0 (Release)
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions Bar */}
          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <button
              onClick={handleLanguageToggle}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all border ${
                theme === "dark" 
                ? "bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-300" 
                : "bg-white border-slate-200 hover:bg-slate-100 text-slate-700"
              }`}
              id="language-switcher-btn"
            >
              <Languages size={16} />
              <span className="font-medium text-xs">
                {language === "ar" ? "English" : "العربية"}
              </span>
            </button>

            {/* Dark & Light Theme Switcher */}
            <button
              onClick={handleThemeToggle}
              className={`p-2 rounded-lg border transition-all ${
                theme === "dark" 
                ? "bg-slate-900 border-slate-800 text-amber-400 hover:bg-slate-850" 
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
              id="theme-toggler-btn"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex gap-8">
        {/* Desktop Sidebar Navigation */}
        <aside className="w-64 shrink-0 hidden md:flex flex-col gap-2">
          <div className={`p-4 rounded-xl border mb-2 transition-colors ${
            theme === "dark" ? "bg-slate-900/50 border-slate-900" : "bg-white border-slate-100 shadow-sm"
          }`}>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">{t.sidebarTitle}</h2>
            <p className="text-xs text-slate-500">{t.sidebarSubtitle}</p>
          </div>
          <nav className="flex flex-col gap-1.5">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveModule(item.id)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 transform scale-[1.02]"
                    : theme === "dark"
                    ? "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                    : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
                  }`}
                  id={`nav-${item.id}`}
                >
                  <Icon size={18} className={isActive ? "text-white" : "text-slate-450"} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Slide Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden animate-fade-in">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <nav className={`fixed top-0 bottom-0 w-72 max-w-sm flex flex-col gap-4 p-6 shadow-2xl transition-transform ${
              isRtl ? "right-0" : "left-0"
            } ${theme === "dark" ? "bg-slate-950 text-slate-100" : "bg-white text-slate-800"}`}>
              <div className="flex items-center justify-between border-b pb-4 border-slate-800/10">
                <span className="font-bold">{t.sidebarTitle}</span>
                <button onClick={() => setMobileOpen(false)} className="p-1 rounded-md hover:bg-slate-800/10">
                  <X size={20} />
                </button>
              </div>
              <div className="flex flex-col gap-2 mt-2">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeModule === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveModule(item.id);
                        setMobileOpen(false);
                      }}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                        isActive
                        ? "bg-indigo-600 text-white"
                        : theme === "dark"
                        ? "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                      id={`mobile-nav-${item.id}`}
                    >
                      <Icon size={18} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>
        )}

        {/* Primary Main Render Stage */}
        <main className="flex-1 min-w-0">
          {children}
        </main>
      </div>

      {/* Footer system details */}
      <footer className={`mt-16 border-t py-6 text-center text-xs transition-colors duration-200 ${
        theme === "dark" ? "bg-slate-950 border-slate-900 text-slate-500" : "bg-slate-100 border-slate-200 text-slate-400"
      }`}>
        <p>© 2026 {t.appName} — {t.appDescription}</p>
      </footer>
    </div>
  );
}
