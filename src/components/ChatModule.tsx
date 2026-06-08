/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, Language, Theme } from "../types";
import { translations } from "../translations";
import { 
  Send, 
  Paperclip, 
  Trash2, 
  User, 
  Cpu, 
  Copy, 
  Check, 
  FileCode,
  Sparkles
} from "lucide-react";

interface ChatModuleProps {
  language: Language;
  theme: Theme;
}

export default function ChatModule({ language, theme }: ChatModuleProps) {
  const t = translations[language];
  const isRtl = language === "ar";
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [attachedFile, setAttachedFile] = useState<{ name: string; type: string; content: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Initialize with greeting if empty
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          content: t.chatSystemGreeting,
          timestamp: new Date().toLocaleTimeString(language === "ar" ? "ar-EG" : "en-US", { hour: 'numeric', minute: '2-digit' })
        }
      ]);
    }
  }, [language]);

  // Keep chat scrolled
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const textResult = event.target?.result as string;
      setAttachedFile({
        name: file.name,
        type: file.type || "text/plain",
        content: textResult
      });
    };
    // Read code/text files directly
    reader.readAsText(file);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: t.chatSystemGreeting,
        timestamp: new Date().toLocaleTimeString(language === "ar" ? "ar-EG" : "en-US", { hour: 'numeric', minute: '2-digit' })
      }
    ]);
    setAttachedFile(null);
    setErrorText(null);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() && !attachedFile) return;

    setErrorText(null);
    const userMessageText = inputValue;
    const filePayload = attachedFile ? { ...attachedFile } : undefined;

    const newUserMsg: ChatMessage = {
      id: "u-" + Date.now(),
      role: "user",
      content: userMessageText,
      timestamp: new Date().toLocaleTimeString(language === "ar" ? "ar-EG" : "en-US", { hour: 'numeric', minute: '2-digit' }),
      file: filePayload
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInputValue("");
    setAttachedFile(null);
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, newUserMsg].map(m => ({ role: m.role, content: m.content })),
          currentFile: filePayload
        })
      });

      if (!response.ok) {
        const errObj = await response.json();
        throw new Error(errObj.error || "Failed secure chat pipeline.");
      }

      const resData = await response.json();
      const botMsg: ChatMessage = {
        id: "b-" + Date.now(),
        role: "assistant",
        content: resData.message,
        timestamp: new Date().toLocaleTimeString(language === "ar" ? "ar-EG" : "en-US", { hour: 'numeric', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error: any) {
      console.error(error);
      setErrorText(error.message || "Failed client endpoint binding.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Helper utility to match and render simple markdown block segments safely
  const renderMessageContent = (msg: ChatMessage) => {
    const text = msg.content;
    const parts = text.split(/(```[\s\S]*?```)/g);

    return parts.map((part, index) => {
      if (part.startsWith("```")) {
        // Code Block
        const lines = part.split("\n");
        const header = lines[0].slice(3).trim();
        const codeText = lines.slice(1, -1).join("\n");
        const blockId = `${msg.id}-block-${index}`;

        return (
          <div key={index} className="my-4 rounded-lg overflow-hidden border border-slate-800 bg-slate-900 font-mono text-xs">
            <div className="flex items-center justify-between px-4 py-2 bg-slate-950 border-b border-slate-800 text-slate-400">
              <span className="font-mono text-[10px] uppercase tracking-wider">{header || "code"}</span>
              <button
                onClick={() => handleCopyText(codeText, blockId)}
                className="flex items-center gap-1.5 hover:text-white transition-colors"
                id={`copy-btn-${blockId}`}
              >
                {copiedId === blockId ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                <span>{copiedId === blockId ? t.copySuccess : t.copyButton}</span>
              </button>
            </div>
            <pre className="p-4 overflow-x-auto text-slate-200 text-left dir-ltr selection:bg-indigo-500/35">
              <code>{codeText}</code>
            </pre>
          </div>
        );
      } else {
        // Normal text with newline support
        const listRegex = /^([*-]|\d+\.)\s+(.+)$/gm;
        
        return (
          <div key={index} className="whitespace-pre-line leading-relaxed text-sm">
            {part}
          </div>
        );
      }
    });
  };

  return (
    <div className={`rounded-2xl border flex flex-col h-[650px] transition-all overflow-hidden ${
      theme === "dark" 
      ? "bg-slate-900/40 border-slate-900 shadow-xl" 
      : "bg-white border-slate-200 shadow-md shadow-slate-100"
    }`}>
      {/* Module Title Head */}
      <div className={`px-6 py-4 border-b flex items-center justify-between ${
        theme === "dark" ? "bg-slate-900/80 border-slate-900" : "bg-slate-50/80 border-slate-200"
      }`}>
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg text-white">
            <Sparkles size={18} />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.moduleChat}</h2>
            <p className="text-xs text-slate-400 dark:text-slate-450">{t.appDescription.substring(0, 70)}...</p>
          </div>
        </div>
        <button
          onClick={handleClearChat}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
            theme === "dark"
            ? "border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-900/40"
            : "border-slate-100 text-slate-600 hover:text-rose-600 hover:bg-slate-100"
          }`}
          id="clear-chat-btn"
        >
          <Trash2 size={14} />
          <span>{t.chatClearHistory}</span>
        </button>
      </div>

      {/* Messages Stream Wrapper */}
      <div className="flex-1 p-6 overflow-y-auto space-y-6">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div 
              key={msg.id} 
              className={`flex gap-3 max-w-3/4 ${
                isUser 
                ? isRtl ? "mr-auto flex-row-reverse" : "ml-auto" 
                : isRtl ? "ml-auto" : "mr-auto"
              }`}
            >
              {/* Avatar Indicator */}
              <div className={`mt-0.5 shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold leading-none ${
                isUser 
                ? "bg-indigo-600 text-white" 
                : theme === "dark" ? "bg-slate-800 text-slate-200 border border-slate-700" : "bg-slate-100 text-slate-600 border border-slate-200"
              }`}>
                {isUser ? <User size={15} /> : <Cpu size={15} />}
              </div>

              {/* Message Payload Box */}
              <div className="space-y-1">
                <div className={`p-4 rounded-2xl md:text-sm text-xs leading-relaxed ${
                  isUser 
                  ? "bg-indigo-600 text-white rounded-br-none" 
                  : theme === "dark" ? "bg-slate-900 text-slate-200 border border-slate-800 rounded-bl-none" : "bg-slate-100 text-slate-800 rounded-bl-none"
                }`}>
                  {/* Handle file indicator */}
                  {msg.file && (
                    <div className="mb-2 p-2 rounded-lg bg-black/15 flex items-center gap-2 font-mono text-[11px] max-w-xs overflow-hidden text-ellipsis whitespace-nowrap">
                      <FileCode size={14} />
                      <span className="underline">{msg.file.name}</span>
                    </div>
                  )}

                  {/* Render content */}
                  {renderMessageContent(msg)}
                </div>
                
                {/* Timestamp indicators */}
                <span className={`text-[10px] text-slate-400 block px-1 ${
                  isUser ? isRtl ? "text-right" : "text-left" : isRtl ? "text-left" : "text-right"
                }`}>
                  {msg.timestamp}
                </span>
              </div>
            </div>
          );
        })}

        {/* Loading micro-animation */}
        {loading && (
          <div className={`flex gap-3 max-w-xs ${isRtl ? "ml-auto" : "mr-auto"}`}>
            <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs ${
              theme === "dark" ? "bg-slate-800 text-slate-350" : "bg-slate-100 text-slate-500"
            }`}>
              <Cpu size={15} className="animate-spin" />
            </div>
            <div className={`p-4 rounded-2xl text-xs flex items-center gap-2 ${
              theme === "dark" ? "bg-slate-900 text-slate-400 border border-slate-800" : "bg-slate-100 text-slate-600"
            }`}>
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              <span className="ms-1">{t.loading}</span>
            </div>
          </div>
        )}

        {errorText && (
          <div className="p-4 rounded-xl border border-rose-900/30 bg-rose-950/10 text-rose-400 text-xs flex items-start gap-2.5 max-w-xl mx-auto">
            <span className="font-bold">{t.errorTitle}:</span>
            <p>{errorText}</p>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Inputs Form Action Box */}
      <form onSubmit={handleSendMessage} className={`p-4 border-t ${
        theme === "dark" ? "bg-slate-900/60 border-slate-900" : "bg-slate-50/60 border-slate-200"
      }`}>
        {attachedFile && (
          <div className="mb-3 px-3 py-1.5 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs inline-flex items-center gap-2">
            <FileCode size={14} />
            <span>{t.chatFileAttached} <strong>{attachedFile.name}</strong></span>
            <button
              type="button"
              className="hover:text-rose-400 font-bold"
              onClick={() => setAttachedFile(null)}
              id="detach-file-btn"
            >
              ✕
            </button>
          </div>
        )}

        <div className="flex gap-2">
          {/* File Upload Selector Button representation */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`p-3 rounded-xl border transition-all ${
              theme === "dark"
              ? "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
              : "bg-white border-slate-200 text-slate-500 hover:bg-slate-100"
            }`}
            title={t.chatFileUpload}
            id="attachment-trigger-btn"
          >
            <Paperclip size={18} />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".json,.js,.ts,.tsx,.css,.html,.md,.txt,.yaml,.yml"
            className="hidden"
            id="file-input-field"
          />

          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={t.promptPlaceholder}
            className={`flex-1 px-4 py-2 text-sm rounded-xl border transition-all outline-none focus:ring-2 focus:ring-indigo-500/30 font-sans ${
              theme === "dark"
              ? "bg-slate-950 border-slate-800 text-white placeholder-slate-500"
              : "bg-white border-slate-200 text-slate-800 placeholder-slate-400 focus:border-indigo-500"
            }`}
            disabled={loading}
            id="chat-input-text"
          />

          <button
            type="submit"
            disabled={loading || (!inputValue.trim() && !attachedFile)}
            className="p-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 transition-all font-semibold shadow-lg shadow-indigo-600/30 disabled:opacity-50 disabled:pointer-events-none self-end"
            id="send-chat-submit-btn"
          >
            <Send size={18} className={isRtl ? "rotate-180" : ""} />
          </button>
        </div>
      </form>
    </div>
  );
}
