'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import ChatContainer from '@/components/ChatContainer';
import CommandMenu from '@/components/CommandMenu';
import { generateId } from '@/lib/utils';
import { getSessions, saveSession, deleteSession as deleteSessionStorage, getActiveSessionId, setActiveSessionId, clearAllSessions } from '@/lib/storage';
import type { ChatSession } from '@/types';

export default function Home() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionIdState] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // Load sessions from localStorage
  useEffect(() => {
    setMounted(true);
    const loadedSessions = getSessions();
    setSessions(loadedSessions);

    const savedActiveId = getActiveSessionId();
    if (savedActiveId && loadedSessions.find((s) => s.id === savedActiveId)) {
      setActiveSessionIdState(savedActiveId);
    } else if (loadedSessions.length > 0) {
      setActiveSessionIdState(loadedSessions[0].id);
    } else {
      // Create initial session
      const newSession = createNewSession();
      setSessions([newSession]);
      setActiveSessionIdState(newSession.id);
    }
  }, []);

  const createNewSession = (): ChatSession => {
    return {
      id: generateId(),
      title: 'New Chat',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
  };

  const handleNewChat = () => {
    const newSession = createNewSession();
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionIdState(newSession.id);
    setActiveSessionId(newSession.id);
    saveSession(newSession);
  };

  const handleSelectSession = (sessionId: string) => {
    setActiveSessionIdState(sessionId);
    setActiveSessionId(sessionId);
  };

  const handleDeleteSession = (sessionId: string) => {
    deleteSessionStorage(sessionId);
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    
    if (activeSessionId === sessionId) {
      const remaining = sessions.filter((s) => s.id !== sessionId);
      if (remaining.length > 0) {
        setActiveSessionIdState(remaining[0].id);
        setActiveSessionId(remaining[0].id);
      } else {
        handleNewChat();
      }
    }
  };

  const handleUpdateSession = (updatedSession: ChatSession) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === updatedSession.id ? updatedSession : s))
    );
  };

  const handleClearHistory = () => {
    if (confirm('Are you sure you want to clear all chat history?')) {
      clearAllSessions();
      const newSession = createNewSession();
      setSessions([newSession]);
      setActiveSessionIdState(newSession.id);
      saveSession(newSession);
    }
  };

  const handleSettings = () => {
    alert('Settings menu - Coming soon!');
  };

  const activeSession = sessions.find((s) => s.id === activeSessionId);

  if (!mounted) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-white">
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
      />

      {activeSession ? (
        <ChatContainer
          session={activeSession}
          onUpdateSession={handleUpdateSession}
        />
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-500">
          No active session
        </div>
      )}

      <CommandMenu
        onNewChat={handleNewChat}
        onClearHistory={handleClearHistory}
        onSettings={handleSettings}
      />
    </div>
  );
}