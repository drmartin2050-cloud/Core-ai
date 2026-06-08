/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import DashboardLayout from "./components/DashboardLayout";
import ChatModule from "./components/ChatModule";
import GitHubModule from "./components/GitHubModule";
import GeneratorModule from "./components/GeneratorModule";
import WorkflowModule from "./components/WorkflowModule";
import PromptModule from "./components/PromptModule";
import ReviewModule from "./components/ReviewModule";
import { ActiveModule, Language, Theme } from "./types";

export default function App() {
  const [activeModule, setActiveModule] = useState<ActiveModule>("chat");
  const [language, setLanguage] = useState<Language>("ar"); // Defaults to Arabic (RTL) natively as requested
  const [theme, setTheme] = useState<Theme>("dark"); // SaaS default glassmorphic dark theme

  const renderActiveModule = () => {
    switch (activeModule) {
      case "chat":
        return <ChatModule language={language} theme={theme} />;
      case "github":
        return <GitHubModule language={language} theme={theme} />;
      case "html":
        return <GeneratorModule language={language} theme={theme} mode="html" />;
      case "react":
        return <GeneratorModule language={language} theme={theme} mode="react" />;
      case "n8n":
        return <WorkflowModule language={language} theme={theme} />;
      case "prompt":
        return <PromptModule language={language} theme={theme} />;
      case "review":
        return <ReviewModule language={language} theme={theme} />;
      default:
        return <ChatModule language={language} theme={theme} />;
    }
  };

  return (
    <DashboardLayout
      activeModule={activeModule}
      setActiveModule={setActiveModule}
      language={language}
      setLanguage={setLanguage}
      theme={theme}
      setTheme={setTheme}
    >
      {renderActiveModule()}
    </DashboardLayout>
  );
}
