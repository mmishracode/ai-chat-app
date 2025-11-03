export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  isStreaming?: boolean;
  artifacts?: Artifact[];
}

export interface Artifact {
  id: string;
  type: 'code' | 'markdown' | 'text';
  content: string;
  language?: string;
  isExpanded?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface MentionUser {
  id: string;
  name: string;
  email?: string;
}

export interface SearchResult {
  id: string;
  text: string;
  highlight?: string;
}