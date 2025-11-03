'use client';

import { useState, useEffect, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import Message from './Message';
import ChatInput from './ChatInput';
import StickyQuestionHeader from './StickyQuestionHeader';
import { ScrollArea } from '@/components/ui/scroll-area';
import { generateId } from '@/lib/utils';
import type { Message as MessageType, ChatSession } from '@/types';
import { saveSession } from '@/lib/storage';

interface ChatContainerProps {
  session: ChatSession;
  onUpdateSession: (session: ChatSession) => void;
}

export default function ChatContainer({ session, onUpdateSession }: ChatContainerProps) {
  const [messages, setMessages] = useState<MessageType[]>(session.messages);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages(session.messages);
  }, [session.id, session.messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });

      if (!response.body) throw new Error('No response body');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;

        // Update streaming message
        setMessages((prev) => {
          const newMessages = [...prev];
          const lastMessage = newMessages[newMessages.length - 1];
          if (lastMessage && lastMessage.role === 'assistant' && lastMessage.isStreaming) {
            lastMessage.content = fullText;
          }
          return newMessages;
        });
      }

      return fullText;
    },
    onMutate: async (message) => {
      // Add user message
      const userMessage: MessageType = {
        id: generateId(),
        role: 'user',
        content: message,
        timestamp: Date.now(),
      };

      // Add streaming assistant message
      const assistantMessage: MessageType = {
        id: generateId(),
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
        isStreaming: true,
      };

      setMessages((prev) => [...prev, userMessage, assistantMessage]);
    },
    onSuccess: (fullText) => {
      // Mark streaming as complete
      setMessages((prev) => {
        const newMessages = [...prev];
        const lastMessage = newMessages[newMessages.length - 1];
        if (lastMessage && lastMessage.isStreaming) {
          lastMessage.isStreaming = false;
        }

        // Update session
        const updatedSession: ChatSession = {
          ...session,
          messages: newMessages,
          updatedAt: Date.now(),
          title: session.title === 'New Chat' && newMessages.length > 0
            ? newMessages[0].content.slice(0, 50) + (newMessages[0].content.length > 50 ? '...' : '')
            : session.title,
        };
        saveSession(updatedSession);
        onUpdateSession(updatedSession);

        return newMessages;
      });
    },
  });

  const handleSend = (message: string) => {
    chatMutation.mutate(message);
  };

  const handleRegenerate = () => {
    const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUserMessage) {
      // Remove last assistant message
      setMessages((prev) => prev.slice(0, -1));
      chatMutation.mutate(lastUserMessage.content);
    }
  };

  const handleEdit = (messageId: string, newContent: string) => {
    const messageIndex = messages.findIndex((m) => m.id === messageId);
    if (messageIndex === -1) return;

    // Remove all messages after this one
    const newMessages = messages.slice(0, messageIndex + 1);
    newMessages[messageIndex].content = newContent;
    setMessages(newMessages);

    // Regenerate response
    chatMutation.mutate(newContent);
  };

  return (
    <div className="flex-1 flex flex-col h-screen">
      <ScrollArea className="flex-1">
        <div className="max-w-4xl mx-auto px-4 py-8">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="text-center">
                <h2 className="text-2xl font-semibold mb-2">Start a conversation</h2>
                <p className="text-sm">Type a message below to begin</p>
              </div>
            </div>
          ) : (
            messages.map((message, index) => {
              const prevMessage = index > 0 ? messages[index - 1] : null;
              const showStickyHeader = message.role === 'user' && prevMessage?.role === 'assistant';

              return (
                <div key={message.id}>
                  {showStickyHeader && (
                    <StickyQuestionHeader
                      question={message.content}
                      messageId={message.id}
                    />
                  )}
                  <Message
                    message={message}
                    onRegenerate={message.role === 'assistant' && index === messages.length - 1 ? handleRegenerate : undefined}
                    onEdit={message.role === 'user' ? (content) => handleEdit(message.id, content) : undefined}
                  />
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      <ChatInput onSend={handleSend} disabled={chatMutation.isPending} />
    </div>
  );
}