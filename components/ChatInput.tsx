'use client';

import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { highlightMatch } from '@/lib/utils';
import type { MentionUser } from '@/types';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export default function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [input, setInput] = useState('');
  const [showMentions, setShowMentions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Extract mention query from input
  useEffect(() => {
    const cursorPos = textareaRef.current?.selectionStart || 0;
    const textBeforeCursor = input.slice(0, cursorPos);
    const lastAtSymbol = textBeforeCursor.lastIndexOf('@');

    if (lastAtSymbol !== -1) {
      const query = textBeforeCursor.slice(lastAtSymbol + 1);
      if (!query.includes(' ')) {
        setMentionQuery(query);
        setShowMentions(true);
        return;
      }
    }
    setShowMentions(false);
  }, [input]);

  // Fetch mentions using React Query
  const { data: mentionsData } = useQuery({
    queryKey: ['mentions', mentionQuery],
    queryFn: async () => {
      if (!mentionQuery) return { success: false, data: [] };
      const res = await fetch(`/api/mentions?q=${encodeURIComponent(mentionQuery)}`);
      return res.json();
    },
    enabled: showMentions && mentionQuery.length > 0,
    staleTime: 60000, // Cache for 1 minute
  });

  const mentions: MentionUser[] = mentionsData?.data || [];

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (showMentions && mentions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev < mentions.length - 1 ? prev + 1 : prev));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : 0));
      } else if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        selectMention(mentions[selectedIndex]);
        return;
      } else if (e.key === 'Escape') {
        setShowMentions(false);
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey && !showMentions) {
      e.preventDefault();
      handleSend();
    }
  };

  const selectMention = (mention: MentionUser) => {
    const cursorPos = textareaRef.current?.selectionStart || 0;
    const textBeforeCursor = input.slice(0, cursorPos);
    const lastAtSymbol = textBeforeCursor.lastIndexOf('@');
    const textAfterCursor = input.slice(cursorPos);
    
    const newInput = input.slice(0, lastAtSymbol) + `@${mention.name} ` + textAfterCursor;
    setInput(newInput);
    setShowMentions(false);
    setSelectedIndex(0);
    textareaRef.current?.focus();
  };

  const handleSend = () => {
    if (input.trim() && !disabled) {
      onSend(input.trim());
      setInput('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  return (
    <div className="relative">
      {showMentions && mentions.length > 0 && (
        <div className="absolute bottom-full mb-2 w-full max-h-64 overflow-y-auto bg-white border border-gray-300 rounded-lg shadow-lg">
          {mentions.map((mention, index) => {
            const highlighted = highlightMatch(mention.name, mentionQuery);
            return (
              <button
                key={mention.id}
                onClick={() => selectMention(mention)}
                className={`w-full text-left px-4 py-2 hover:bg-gray-100 transition-colors ${
                  index === selectedIndex ? 'bg-gray-100' : ''
                }`}
              >
                <div className="font-medium">
                  {highlighted.map((part, i) => (
                    <span key={i} className={part.isMatch ? 'font-bold' : ''}>
                      {part.text}
                    </span>
                  ))}
                </div>
                <div className="text-xs text-gray-500">{mention.email}</div>
              </button>
            );
          })}
        </div>
      )}

      <div className="flex items-end gap-2 p-4 border-t border-gray-200">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Type @ to mention someone..."
          disabled={disabled}
          rows={1}
          className="flex-1 resize-none border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black max-h-32 overflow-y-auto"
          style={{ minHeight: '42px' }}
        />
        <Button onClick={handleSend} disabled={disabled || !input.trim()} size="icon">
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
