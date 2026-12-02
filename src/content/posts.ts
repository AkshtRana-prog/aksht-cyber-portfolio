// Blog posts data — all real published articles from src/data/blogs.js
import legacyBlogs from "../data/blogs";

export interface BlogPost {
  id: string;
  title: string;
  date: string;
  category: string;
  description: string;
  readingTime?: string;
  content: string;
}

const SLUGS = [
  "phishing-detector-evolution",
  "rule-based-phishing-detector",
  "wazuh-home-lab",
  "cybersecurity-portfolio",
];

function estimateReadTime(text: string): string {
  const words = text.trim().split(/\s+/).length;
  return `${Math.max(2, Math.round(words / 180))} min`;
}

export const posts: BlogPost[] = legacyBlogs.map((b, i) => ({
  id: SLUGS[i] ?? `post-${i + 1}`,
  title: b.title.trim(),
  date: b.date || "2026",
  category: (b.category || b.tag || "Cybersecurity").trim(),
  description: b.description.trim(),
  readingTime: estimateReadTime(b.content || ""),
  content: (b.content || "").trim(),
}));
