'use client';

import React from 'react';

interface StylizedHeadlineProps {
  text: string;
  surface?: 'light' | 'dark';
  highlightTerms?: string[];
}

const DEFAULT_HIGHLIGHTS = [
  'Piping Hot on Cue',
  'Piping Hot',
  'piping-hot',
  'Item 7 Mastery',
  'Item 7',
  'Talk About the Food First',
  'Taste-Bud Alignment',
  'Taste-Bud',
  'Chop Express',
  'Zero-Drama Food Affairs',
  'Food Affairs',
];

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export default function StylizedHeadline({
  text,
  surface = 'dark',
  highlightTerms = DEFAULT_HIGHLIGHTS,
}: StylizedHeadlineProps) {
  const orderedTerms = [...highlightTerms].sort((a, b) => b.length - a.length);
  const regex = new RegExp(`(${orderedTerms.map(escapeRegex).join('|')})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) => {
        const isHighlight = orderedTerms.some(
          (term) => term.toLowerCase() === part.toLowerCase()
        );
        if (!isHighlight) {
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        }
        return (
          <span
            key={idx}
            className={`inline-block font-display italic font-bold tracking-[-0.02em] transition-transform duration-200 hover:scale-[1.02] pr-1 ${
              surface === 'dark'
                ? 'text-fire-gradient'
                : 'text-fire-gradient-light'
            }`}
          >
            {part}
          </span>
        );
      })}
    </>
  );
}
