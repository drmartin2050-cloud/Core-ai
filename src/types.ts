/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Language = "ar" | "en";

export type Theme = "light" | "dark";

export type ActiveModule = "chat" | "github" | "html" | "react" | "n8n" | "prompt" | "review";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  file?: {
    name: string;
    type: string;
    content: string; // Base64 or raw code content
  };
}

export interface GeneratedArtifact {
  id: string;
  type: "html" | "react" | "n8n" | "prompt" | "review";
  title: string;
  prompt: string;
  output: string;
  timestamp: string;
}

export interface GitHubRepoInfo {
  name: string;
  owner: string;
  description: string;
  stars: number;
  forks: number;
  languages: Record<string, number>;
  license: string;
}

export interface GeneratorDetails {
  type?: string;
  vibe?: string;
  componentName?: string;
}
