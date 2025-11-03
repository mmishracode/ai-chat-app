'use client';

import { useEffect, useState, useRef } from 'react';

interface StickyQuestionHeaderProps {
  question: string;
  messageId: string;
}

export default function StickyQuestionHeader({ question, messageId }: StickyQuestionHeaderProps) {
  const [isSticky, setIsSticky] = useState(false);
  const questionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (questionRef.current) {
        const rect = questionRef.current.getBoundingClientRect();
        setIsSticky(rect.top <= 0);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div ref={questionRef} className="relative">
      <div
        className={`transition-all duration-200 ${
          isSticky
            ? 'fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-300 shadow-sm'
            : 'mb-4'
        }`}
      >
        <div className={`${isSticky ? 'max-w-4xl mx-auto px-4 py-3' : ''}`}>
          <h2 className={`font-semibold ${isSticky ? 'text-base' : 'text-lg'}`}>
            {question}
          </h2>
        </div>
      </div>
      {isSticky && <div className="h-12" />} {/* Spacer */}
    </div>
  );
}