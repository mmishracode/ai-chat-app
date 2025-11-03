'use client';

import { useState } from 'react';
import { Copy, Check, RotateCw, Edit2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Button } from '@/components/ui/button';
import ArtifactBlock from './ArtifactBlock';
import type { Message as MessageType } from '@/types';
import { extractArtifacts } from '@/lib/utils';

interface MessageProps {
  message: MessageType;
  onRegenerate?: () => void;
  onEdit?: (content: string) => void;
}

export default function Message({ message, onRegenerate, onEdit }: MessageProps) {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);

  const isUser = message.role === 'user';
  const { cleanContent, artifacts } = extractArtifacts(message.content);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit(editContent);
      setIsEditing(false);
    }
  };

  if (isEditing && isUser) {
    return (
      <div className="mb-6">
        <div className="bg-white border border-gray-300 rounded-lg p-4">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full min-h-24 border border-gray-300 rounded p-2 focus:outline-none focus:ring-2 focus:ring-black"
          />
          <div className="flex gap-2 mt-2">
            <Button onClick={handleEdit} size="sm">Save</Button>
            <Button onClick={() => setIsEditing(false)} variant="outline" size="sm">Cancel</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`mb-6 ${isUser ? 'flex justify-end' : ''}`}>
      <div className={`max-w-3xl ${isUser ? 'w-auto' : 'w-full'}`}>
        <div className={`rounded-lg p-4 ${isUser ? 'bg-black text-white' : 'bg-white border border-gray-300'}`}>
          {message.isStreaming && (
            <div className="flex items-center gap-2 mb-2 text-sm text-gray-500">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span>Thinking...</span>
            </div>
          )}
          
          <div className={`prose prose-sm max-w-none ${isUser ? 'prose-invert' : ''}`}>
            <ReactMarkdown>{cleanContent}</ReactMarkdown>
          </div>

          {artifacts.map((artifact) => (
            <ArtifactBlock key={artifact.id} artifact={artifact} />
          ))}
        </div>

        {!isUser && !message.isStreaming && (
          <div className="flex items-center gap-2 mt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="h-8"
            >
              {copied ? <Check className="w-3 h-3 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
            {onRegenerate && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onRegenerate}
                className="h-8"
              >
                <RotateCw className="w-3 h-3 mr-1" />
                Regenerate
              </Button>
            )}
          </div>
        )}

        {isUser && !message.isStreaming && onEdit && (
          <div className="flex justify-end mt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(true)}
              className="h-8"
            >
              <Edit2 className="w-3 h-3 mr-1" />
              Edit
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
