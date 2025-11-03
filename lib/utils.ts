import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function highlightMatch(text: string, query: string): { text: string; isMatch: boolean }[] {
  if (!query) return [{ text, isMatch: false }];
  
  const regex = new RegExp(`(${query})`, 'gi');
  const parts = text.split(regex);
  
  return parts.map(part => ({
    text: part,
    isMatch: regex.test(part)
  }));
}

export function extractArtifacts(content: string): { cleanContent: string; artifacts: any[] } {
  const artifacts: any[] = [];
  
  // Extract code blocks
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
  let match;
  let cleanContent = content;
  
  while ((match = codeBlockRegex.exec(content)) !== null) {
    artifacts.push({
      id: generateId(),
      type: 'code',
      language: match[1] || 'text',
      content: match[2].trim(),
      isExpanded: false
    });
  }
  
  // Remove code blocks from content for clean display
  cleanContent = content.replace(codeBlockRegex, '[Code Block]');
  
  return { cleanContent, artifacts };
}