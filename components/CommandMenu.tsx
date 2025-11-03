'use client';

import { useEffect, useState } from 'react';
import { Command } from 'cmdk';
import { Plus, Trash2, Settings, X } from 'lucide-react';

interface CommandMenuProps {
  onNewChat: () => void;
  onClearHistory: () => void;
  onSettings: () => void;
}

export default function CommandMenu({ onNewChat, onClearHistory, onSettings }: CommandMenuProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const handleAction = (action: () => void) => {
    action();
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setOpen(false)}>
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg">
        <Command className="rounded-lg border border-gray-300 bg-white shadow-2xl">
          <div className="flex items-center border-b border-gray-200 px-3">
            <Command.Input
              placeholder="Type a command or search..."
              className="flex h-12 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-gray-400"
            />
            <button
              onClick={() => setOpen(false)}
              className="p-2 hover:bg-gray-100 rounded"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <Command.List className="max-h-[300px] overflow-y-auto p-2">
            <Command.Empty className="py-6 text-center text-sm text-gray-500">
              No results found.
            </Command.Empty>
            <Command.Group heading="Actions" className="text-xs text-gray-500 px-2 py-1.5">
              <Command.Item
                onSelect={() => handleAction(onNewChat)}
                className="flex items-center gap-3 rounded-md px-2 py-2 text-sm cursor-pointer hover:bg-gray-100 data-[selected=true]:bg-gray-100"
              >
                <Plus className="h-4 w-4" />
                <span>New Chat</span>
                <kbd className="ml-auto text-xs text-gray-500">⌘N</kbd>
              </Command.Item>
              <Command.Item
                onSelect={() => handleAction(onClearHistory)}
                className="flex items-center gap-3 rounded-md px-2 py-2 text-sm cursor-pointer hover:bg-gray-100 data-[selected=true]:bg-gray-100"
              >
                <Trash2 className="h-4 w-4" />
                <span>Clear History</span>
                <kbd className="ml-auto text-xs text-gray-500">⌘⌫</kbd>
              </Command.Item>
              <Command.Item
                onSelect={() => handleAction(onSettings)}
                className="flex items-center gap-3 rounded-md px-2 py-2 text-sm cursor-pointer hover:bg-gray-100 data-[selected=true]:bg-gray-100"
              >
                <Settings className="h-4 w-4" />
                <span>Settings</span>
                <kbd className="ml-auto text-xs text-gray-500">⌘,</kbd>
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}