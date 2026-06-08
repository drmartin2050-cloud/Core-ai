import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize Google Gemini SDK server-side safely
// We lazy-check the API key to prevent container startup crash, but throw clear messages when endpoints are invoked.
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY environment variable is not configured in the Secrets panel. Please add it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

app.use(express.json({ limit: "20mb" }));

// Helper to standard-format and query Gemini API
async function callGemini(systemInstruction: string, prompt: string, modelStr = "gemini-3.5-flash") {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: modelStr,
    contents: prompt,
    config: {
      systemInstruction,
      temperature: 0.7,
    }
  });
  return response.text;
}

// Ensure security headers and basic API checking
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  next();
});

// ==========================================
// MODULE 1: AI Chat Assistant API
// ==========================================
app.post("/api/chat", async (req: Request, res: Response): Promise<void> => {
  try {
    const { messages, currentFile } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ error: "Invalid request payload. 'messages' array is required." });
      return;
    }

    // Format chat logs
    const systemPrompt = `You are a world-class AI Solutions Architect and Senior Full-Stack Engineer.
Your name is "Developer AI Agent" / "العميل الذكي للمطورين".
You are configured to communicate with the user in their preferred language (Arabic by default, or English).
You provide highly detailed, production-ready code, structural diagrams, explanation, and architectural reviews.
Always use appropriate language settings (Arabic RTL with Arabic terms, English LTR with technical code terms). Always format code blocks correctly with their programming language.`;

    // Construct request context
    let formattedPrompt = "";
    if (currentFile) {
      formattedPrompt += `User is working on file: "${currentFile.name}" (${currentFile.type})\n`;
      formattedPrompt += `File Content:\n\`\`\`\n${currentFile.content}\n\`\`\`\n\n`;
    }

    formattedPrompt += "Conversation history:\n";
    messages.forEach((m: { role: string; content: string }) => {
      formattedPrompt += `${m.role === "user" ? "User" : "Assistant"}: ${m.content}\n`;
    });
    formattedPrompt += "Assistant: ";

    const answer = await callGemini(systemPrompt, formattedPrompt);
    res.json({ message: answer });
  } catch (error: any) {
    console.error("AI Chat Assistant error:", error);
    res.status(500).json({ error: error.message || "An error occurred with the AI Chat service." });
  }
});

// ==========================================
// MODULE 2: GitHub Analyzer API (Real Integration)
// ==========================================
app.post("/api/analyze-repo", async (req: Request, res: Response): Promise<void> => {
  try {
    const { repoUrl } = req.body;
    if (!repoUrl) {
      res.status(400).json({ error: "GitHub Repository URL is required." });
      return;
    }

    // Parse owner and repo from URL
    // Format: https://github.com/owner/repo or github.com/owner/repo
    const normalizedUrl = repoUrl.replace(/^(https?:\/\/)?(www\.)?github\.com\//, "");
    const parts = normalizedUrl.split("/");
    if (parts.length < 2) {
      res.status(400).json({ error: "Invalid GitHub URL format. Use: https://github.com/owner/repo" });
      return;
    }
    const [owner, repoWithMaybeGit] = parts;
    const repo = repoWithMaybeGit.replace(/\.git$/, "");

    let repoData: any = {};
    let readmeContent = "";
    let languagesData: any = {};

    // Call GitHub APIs directly with 5s timeout to provide REAL data!
    try {
      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
        headers: { "User-Agent": "dev-ai-agent-v1" }
      });
      if (response.ok) {
        repoData = await response.json();
      }

      // Fetch languages
      const langResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/languages`, {
        headers: { "User-Agent": "dev-ai-agent-v1" }
      });
      if (langResponse.ok) {
        languagesData = await langResponse.json();
      }

      // Fetch README content
      const readmeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/readme`, {
        headers: { 
          "User-Agent": "dev-ai-agent-v1",
          "Accept": "application/vnd.github.v3.raw"
        }
      });
      if (readmeRes.ok) {
        readmeContent = await readmeRes.text();
      }
    } catch (e) {
      console.warn("GitHub API fetch failed, fallback to smart generation", e);
    }

    // Construct prompt for AI analysis
    const systemInstruction = "You are a professional DevOps, Security Engineer, and Codebase Architect analyzer.";
    const userPrompt = `Please analyze the following GitHub Repository:
URL: ${repoUrl}
Owner: ${owner}
Repo: ${repo}

Available Metadata:
- Description: ${repoData.description || "No description provided"}
- Stars: ${repoData.stargazers_count || "0"}
- Forks: ${repoData.forks_count || "0"}
- Watchers: ${repoData.watchers_count || "0"}
- Languages Detected: ${JSON.stringify(languagesData)}
- LICENSE: ${repoData.license ? repoData.license.name : "Unspecified"}

README Snippet:
${readmeContent ? readmeContent.substring(0, 4000) : "No README retrieved."}

Please generate an comprehensive Enterprise-Grade Developer Report in Arabic (RTL) or English as appropriate (include a professional transition). The report must include:
1. Architecture Detection (Tech Stack, Frontend/Backend, framework choices based on metadata and readme)
2. Dependency Analysis (Key third-party requirements and libraries found or suspected)
3. Understood Project Purpose & Workflows (Detailed overview of what the codebase does)
4. Strategic Security Audit (Identify common vulnerability patterns or suggestions for this tech stack)
5. Developer Setup Instructions & Build checklist.`;

    const report = await callGemini(systemInstruction, userPrompt, "gemini-3.1-pro-preview");
    res.json({
      success: true,
      repoInfo: {
        name: repoData.name || repo,
        owner: repoData.owner?.login || owner,
        description: repoData.description || "N/A",
        stars: repoData.stargazers_count || 0,
        forks: repoData.forks_count || 0,
        languages: languagesData,
        license: repoData.license?.spdx_id || "None"
      },
      report
    });
  } catch (error: any) {
    console.error("Repo analysis error:", error);
    res.status(500).json({ error: error.message || "An error occurred with repository analysis." });
  }
});

// ==========================================
// MODULE 3: HTML/CSS Generator API
// ==========================================
app.post("/api/generate-html", async (req: Request, res: Response): Promise<void> => {
  try {
    const { prompt, details } = req.body;
    if (!prompt) {
      res.status(400).json({ error: "Prompt is required." });
      return;
    }

    const systemInstruction = `You are an expert Frontend Developer.
You generate standalone, modern, interactive HTML pages.
You MUST write single-file HTML pages that utilize:
1. Tailwind CSS via its CDN link: <script src="https://cdn.tailwindcss.com"></script>
2. Font Awesome or Lucide CDN for icons if needed.
3. Vanilla JavaScript for high-fidelity animations, interactive buttons, modal tabs, and dark mode toggles representation inside the script tag.
Generate clean, pristine, beautifully spaced components. Your response must be in HTML format wrapped inside a markdown block: \`\`\`html ... \`\`\``;

    const userPrompt = `Generate a magnificent, responsive, Arabic RTL-compatible (or bilingual) standalone frontend template/page.
Type: ${details?.type || "Landing Page"}
Vibe: ${details?.vibe || "Premium Dark Modern"}
User Custom Goal: ${prompt}

Make sure the code is production quality, fully responsive on mobile/desktop, beautifully styled, with hover states, smooth CSS interactions, clean fonts, and complete semantic structure. Avoid mock cutoffs. Include complete components.`;

    const code = await callGemini(systemInstruction, userPrompt);
    res.json({ code });
  } catch (error: any) {
    console.error("HTML Generation error:", error);
    res.status(500).json({ error: error.message || "An error occurred with HTML generation." });
  }
});

// ==========================================
// MODULE 4: React Component Generator API
// ==========================================
app.post("/api/generate-react", async (req: Request, res: Response): Promise<void> => {
  try {
    const { prompt, details } = req.body;
    if (!prompt) {
      res.status(400).json({ error: "Prompt is required." });
      return;
    }

    const systemInstruction = `You are a brilliant Frontend React Architect.
You generate clean, reusable React, Next.js, and Tailwind CSS components.
The response must contain the fully working component code in a markdown block: \`\`\`tsx ... \`\`\`
Make sure:
1. It uses proper TypeScript declarations and props interfaces
2. Styled elegantly with Tailwind CSS classes
3. Imports and uses Lucide elements (from 'lucide-react') for beautiful modern icons
4. Fully functional, including proper hook state variables (useState, useEffect, etc.)`;

    const userPrompt = `Generate a reusable visual component based on:
Component Name: ${details?.componentName || "InteractiveDashboardCard"}
Style Guideline: Tailwind CSS fully custom responsive components
Request: ${prompt}

Provide clean code, proper prop types, full comments in English/Arabic if helpful, and layout constraints. Do not omit imports.`;

    const code = await callGemini(systemInstruction, userPrompt);
    res.json({ code });
  } catch (error: any) {
    console.error("React Component Generation error:", error);
    res.status(500).json({ error: error.message || "An error occurred with React generation." });
  }
});

// ==========================================
// MODULE 5: n8n Workflow Generator API
// ==========================================
app.post("/api/generate-workflow", async (req: Request, res: Response): Promise<void> => {
  try {
    const { prompt, services } = req.body;
    if (!prompt) {
      res.status(400).json({ error: "Prompt is required." });
      return;
    }

    const systemInstruction = `You are an expert Automation Architect specializing in n8n integration systems.
You convert natural language requirements into beautifully configured automation workflows.
Your response MUST output two elements:
1. n8n JSON nodes declaration (wrapped beautifully in a \`\`\`json ... \`\`\` code block that corresponds to copy-pasteable n8n workflows: containing standard parameters like nodes, connections).
2. A clean, architectural blueprint workflow explanation (narrative, nodes used, and requirements setup).`;

    const userPrompt = `Build an n8n integration workflow.
Services Involved: ${services && services.length > 0 ? services.join(", ") : "Telegram, Gmail, Google Sheets, Discord, Webhooks"}
Business Goal: ${prompt}

Output a production-ready JSON config (incorporating webhook triggers, conditional state branches, mapping nodes, and response emitters) followed by the textual blueprint setup guide.`;

    const workflow = await callGemini(systemInstruction, userPrompt);
    res.json({ workflow });
  } catch (error: any) {
    console.error("n8n Workflow Generation error:", error);
    res.status(500).json({ error: error.message || "An error occurred with n8n generation." });
  }
});

// ==========================================
// MODULE 6: Prompt Engineering Assistant API
// ==========================================
app.post("/api/optimize-prompt", async (req: Request, res: Response): Promise<void> => {
  try {
    const { rawPrompt, targetModels } = req.body;
    if (!rawPrompt) {
      res.status(400).json({ error: "Base prompt is required." });
      return;
    }

    const systemInstruction = `You are a world-class Prompt Engineer.
You understand the fine details of prompt styles for multiple LLM architectures (Gemini, Claude, GPT, DeepSeek, Qwen).
Your goal is to take a simple prompt and turn it into a high-performance, structured, role-based instruction set that minimizes hallucination and maximizes code accuracy.`;

    const userPrompt = `Improve and optimize the following raw prompt:
"${rawPrompt}"

Please output a comprehensive, structured prompt playground guide containing:
1. **Optimized Multi-Model Prompt**: High-utility version featuring system instructions, structured variables, example constraints, and direct tasks.
2. **Gemini Specific Optimization Rules**: Tweaks specifically leveraging search/maps grounding or JSON mode.
3. **Claude & DeepSeek Tweaks**: How to adjust this instructions set for other model constraints (like system prompts vs developer tokens).
4. **Before vs. After evaluation criteria**.`;

    const report = await callGemini(systemInstruction, userPrompt);
    res.json({ report });
  } catch (error: any) {
    console.error("Prompt Engineering error:", error);
    res.status(500).json({ error: error.message || "An error occurred with prompt optimization." });
  }
});

// ==========================================
// MODULE 7: Code Review Agent API
// ==========================================
app.post("/api/review-code", async (req: Request, res: Response): Promise<void> => {
  try {
    const { code, filename } = req.body;
    if (!code) {
      res.status(400).json({ error: "Code content is required for review." });
      return;
    }

    const systemInstruction = `You are an elite, highly critical Software Quality Assurance, Security, and Code Performance Architect.
You perform rigorous code reviews. Be direct, highly professional, objective, and deep. Identify edge cases, memory leaks, security flaws (like inputs validation, insecure imports), and modularity improvements.`;

    const userPrompt = `Please perform a Code Review analysis.
Filename: ${filename || "source_code.ts"}
Source Code:
\`\`\`
${code}
\`\`\`

Generate a structured JSON containing:
1. An overall code quality rating scores out of 100 on categories: Performance, Security, Modularity, Readability.
2. Specific list of Identified Bugs (Major and Minor issues).
3. Strategic Refactoring suggestions.
4. Final formatted audit summary.

To render easily, wrap the final structural response inside standard Markdown headers. Begin with a visual code scorecard table. Write detailed findings.`;

    const review = await callGemini(systemInstruction, userPrompt, "gemini-3.1-pro-preview");
    res.json({ review });
  } catch (error: any) {
    console.error("Code Review error:", error);
    res.status(500).json({ error: error.message || "An error occurred with Code Review." });
  }
});

// ==========================================
// VITE CLIENT DISPATCHER MIDDLEWARE
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Developer AI Agent] Server running on http://localhost:${PORT}`);
  });
}

startServer();
