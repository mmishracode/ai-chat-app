'use client';

import { useState } from 'react';
import { Code, Maximize2, Minimize2, Copy, Check } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Button } from '@/components/ui/button';
import type { Artifact } from '@/types';

interface ArtifactBlockProps {
  artifact: Artifact;
}

export default function ArtifactBlock({ artifact }: ArtifactBlockProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(artifact.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`my-4 border border-gray-300 rounded-lg overflow-hidden ${isExpanded ? 'fixed inset-4 z-50 bg-white' : ''}`}>
      <div className="flex items-center justify-between px-4 py-2 bg-gray-100 border-b border-gray-300">
        <div className="flex items-center gap-2">
          <Code className="w-4 h-4" />
          <span className="text-sm font-medium">{artifact.language || 'Code'}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleCopy}
            className="h-8 w-8"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsExpanded(!isExpanded)}
            className="h-8 w-8"
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>
        </div>
      </div>
      <div className={`overflow-auto ${isExpanded ? 'h-[calc(100vh-8rem)]' : 'max-h-96'}`}>
        <SyntaxHighlighter
          language={artifact.language || 'text'}
          style={oneDark}
          customStyle={{
            margin: 0,
            background: '#1a1a1a',
            fontSize: '0.875rem',
          }}
        >
          {artifact.content}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}