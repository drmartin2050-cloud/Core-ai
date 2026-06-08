/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Language } from "./types";

export interface TranslationDictionary {
  appName: string;
  appDescription: string;
  sidebarTitle: string;
  sidebarSubtitle: string;
  languageLabel: string;
  themeToggle: string;
  
  // Modules name
  moduleChat: string;
  moduleGitHub: string;
  moduleHtml: string;
  moduleReact: string;
  moduleN8N: string;
  modulePrompt: string;
  moduleCodeReview: string;

  // Generic
  promptPlaceholder: string;
  submitButton: string;
  loading: string;
  copySuccess: string;
  copyButton: string;
  errorTitle: string;
  settingsTitle: string;
  resultsTitle: string;

  // Module 1: Chat
  chatSystemGreeting: string;
  chatFileUpload: string;
  chatFileAttached: string;
  chatClearHistory: string;

  // Module 2: GitHub Analyzer
  gitHubPlaceholder: string;
  gitHubAnalyzeBtn: string;
  gitHubRepoStats: string;
  gitHubStars: string;
  gitHubForks: string;
  gitHubLicense: string;
  gitHubLanguages: string;
  gitHubReportTitle: string;

  // Module 3: HTML CSS Generator
  htmlTypeLabel: string;
  htmlVibeLabel: string;
  htmlLandingPage: string;
  htmlDashboard: string;
  htmlAdminPanel: string;
  htmlModernDark: string;
  htmlCleanLight: string;
  htmlRetroCyber: string;
  htmlPreviewTab: string;
  htmlCodeTab: string;

  // Module 4: React Generator
  reactComponentNameLabel: string;
  reactPromptHelper: string;

  // Module 5: n8n Workflow
  n8nServicesLabel: string;
  n8nServicesDesc: string;

  // Module 6: Prompt Eng
  promptOptimizeBtn: string;
  promptOriginal: string;
  promptOptimized: string;

  // Module 7: Code Review
  reviewCodePlaceholder: string;
  reviewBtn: string;
  reviewAuditReport: string;
  reviewScorePerf: string;
  reviewScoreSec: string;
  reviewScoreMod: string;
  reviewScoreRead: string;
}

export const translations: Record<Language, TranslationDictionary> = {
  ar: {
    appName: "العميل الذكي للمطورين",
    appDescription: "منصة هندسة برمجيات مدعومة بالذكاء الاصطناعي لإنشاء الأكواد البرمجية، وتحليل مستودعات جيت هاب، ومراجعة الأمان وجدولة مهام n8n باللغتين العربية والانجليزية.",
    sidebarTitle: "لوحة التحكم",
    sidebarSubtitle: "الأدوات الذكية للمطورين",
    languageLabel: "English",
    themeToggle: "تغيير المظهر",

    moduleChat: "المساعد البرمجي الذكي",
    moduleGitHub: "محلل مستودعات جيت هاب",
    moduleHtml: "منشئ صفحات HTML/CSS",
    moduleReact: "مطور مكونات React",
    moduleN8N: "مصمم سير عمل n8n",
    modulePrompt: "مهندس الأوامر المتقدم",
    moduleCodeReview: "مدقق ومراجع الأكواد",

    promptPlaceholder: "اكتب ما تريده هنا بالتفصيل...",
    submitButton: "إرسال الطلب",
    loading: "جاري المعالجة والإنشاء الذكي...",
    copySuccess: "تم نسخ الكود البرمجي بنجاح!",
    copyButton: "نسخ الكود",
    errorTitle: "حدث خطأ أثناء الخدمة",
    settingsTitle: "إعدادات المكون البرمجي",
    resultsTitle: "النتائج البرمجية المولدة",

    chatSystemGreeting: "مرحباً بك! أنا مساعدك البرمجي الذكي. كيف يمكنني مساعدتك اليوم في هندسة برمجياتك، مراجعة الأكواد، أو بناء الواجهات المذهلة؟",
    chatFileUpload: "أرفق ملف برمجي أو صورة للتصميم",
    chatFileAttached: "تم إرفاق الملف:",
    chatClearHistory: "مسح المحادثة",

    gitHubPlaceholder: "أدخل رابط مستودع جيت هاب (مثال: https://github.com/owner/repo)",
    gitHubAnalyzeBtn: "بدء التحليل الشامل للمستودع",
    gitHubRepoStats: "إحصائيات المستودع الحقيقية",
    gitHubStars: "النجوم",
    gitHubForks: "التفرعات",
    gitHubLicense: "الرخصة",
    gitHubLanguages: "لغات البرمجة المستخدمة",
    gitHubReportTitle: "تقرير جودة وهندسة مستودع جيت هاب",

    htmlTypeLabel: "نوع المشروع الفرعي",
    htmlVibeLabel: "الطابع البصري وتصميم الألوان",
    htmlLandingPage: "صفحة هبوط تسويقية (Landing Page)",
    htmlDashboard: "لوحة تحكم إدارية (Dashboard UI)",
    htmlAdminPanel: "استمارة نماذج ذكية (Modern Form UI)",
    htmlModernDark: "مظهر داكن حديث (Dark Glassmorphic UI)",
    htmlCleanLight: "أبيض بسيط ومريح (Clean Light Aesthetic)",
    htmlRetroCyber: "سيبربنك متميز بالتباين (Bionic Neon Cyber)",
    htmlPreviewTab: "المعاينة التفاعلية الحية",
    htmlCodeTab: "رمز المطور والمصدر",

    reactComponentNameLabel: "اسم المكون البرمجي (React Component)",
    reactPromptHelper: "مثال: بطاقة معلومات المطور مع ميزة التمرير والأنيميشن أو جدول بيانات ذكي مفلتر.",

    n8nServicesLabel: "الخدمات السحابية المراد ربطها",
    n8nServicesDesc: "اختر التطبيقات التي تريد دمجها في سير العمل التلقائي لدفع البيانات بينها",

    promptOptimizeBtn: "بدء تحسين وتوسيع الهيكل الإرشادي",
    promptOriginal: "الأمر المبدئي المكتوب من المستخدم",
    promptOptimized: "الأمر المهندس للاستخدام مع النماذج المتقدمة",

    reviewCodePlaceholder: "قم بلصق الكود المصدري هنا لمراجعته وتحليل أمانه...",
    reviewBtn: "ابدأ المراجعة البرمجية الحية",
    reviewAuditReport: "تقرير فحص الأمان وجودة الأداء",
    reviewScorePerf: "كفاءة الأداء",
    reviewScoreSec: "الوقاية الأمنية",
    reviewScoreMod: "تجزئة وهيكلة الكود",
    reviewScoreRead: "انسيابية القراءة",
  },
  en: {
    appName: "Developer AI Agent",
    appDescription: "An advanced AI-powered platform for developers featuring Arabic/English bilingual support. Tools include code generation, repository analysis, code review, prompt optimization, HTML/CSS and React components generators, and n8n workflows builder.",
    sidebarTitle: "Dashboard",
    sidebarSubtitle: "Developer Smart Tools",
    languageLabel: "العربية (RTL)",
    themeToggle: "Toggle Appearance",

    moduleChat: "AI Chat Assistant",
    moduleGitHub: "GitHub Repository Analyzer",
    moduleHtml: "HTML/CSS Landing Pages Generator",
    moduleReact: "React Component Studio",
    moduleN8N: "n8n Automation Architect",
    modulePrompt: "Prompt Engineering Assistant",
    moduleCodeReview: "Code Quality & Security Reviewer",

    promptPlaceholder: "Describe your requirements in detail component and logic...",
    submitButton: "Send Request",
    loading: "AI Agent is generating results...",
    copySuccess: "Code block copied to clipboard!",
    copyButton: "Copy Code",
    errorTitle: "An error occurred with the service",
    settingsTitle: "Configuration Settings",
    resultsTitle: "Generated Artifact Output",

    chatSystemGreeting: "Welcome! I am your advanced Developer AI Agent. How can I assist you with software design, automated code reviews, or creating production-ready components today?",
    chatFileUpload: "Upload a code file or design screenshot",
    chatFileAttached: "Attached file:",
    chatClearHistory: "Clear chat timeline",

    gitHubPlaceholder: "Enter GitHub repository URL (e.g., https://github.com/owner/repo)",
    gitHubAnalyzeBtn: "Analyze Repository & Generate Report",
    gitHubRepoStats: "Live Repository Insights",
    gitHubStars: "Stars",
    gitHubForks: "Forks",
    gitHubLicense: "License",
    gitHubLanguages: "Tech Languages Detected",
    gitHubReportTitle: "Comprehensive Repository Engineering Architecture Audit",

    htmlTypeLabel: "Sub-project Template Type",
    htmlVibeLabel: "Visual Vibe & Color Scheme",
    htmlLandingPage: "Premium Landing Page",
    htmlDashboard: "Dashboard Analytics UI",
    htmlAdminPanel: "Modern Multi-step Form",
    htmlModernDark: "Dark Glassmorphism",
    htmlCleanLight: "Clean Minimal Light",
    htmlRetroCyber: "Neon Retro Cyberpunk",
    htmlPreviewTab: "Live Interactive Preview",
    htmlCodeTab: "Source Code View",

    reactComponentNameLabel: "React Component Name (CamelCase)",
    reactPromptHelper: "Example: Interactive charts panel with custom responsive metric widgets and slide transitions.",

    n8nServicesLabel: "Target Services Integrity Integration",
    n8nServicesDesc: "Check which products and platforms are routed inside the automation workflow blueprint",

    promptOptimizeBtn: "Optimize instructions for modern LLMs",
    promptOriginal: "Original User Prompt Input",
    promptOptimized: "Professional Engineered System Prompt Instructions",

    reviewCodePlaceholder: "Paste your source code snippet here to test safety alignment and architectural compliance...",
    reviewBtn: "Review Code Integrity",
    reviewAuditReport: "Performance & Security Audit Log Results",
    reviewScorePerf: "Performance Speed",
    reviewScoreSec: "Security Level",
    reviewScoreMod: "Modularity & Reuse",
    reviewScoreRead: "Readability Rating",
  }
};
