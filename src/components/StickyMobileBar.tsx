'use client';

import React from 'react';
import { Calculator, MessageCircle } from 'lucide-react';
import { buildWhatsAppLink } from '@/src/config/site';

interface StickyMobileBarProps {
  onOpenQuote: () => void;
  areaName?: string;
}

export default function StickyMobileBar({ onOpenQuote, areaName }: StickyMobileBarProps) {
  const waMessage = areaName
    ? `Hello Chop Express! I'd like to inquire about event catering in ${areaName}, Lagos.`
    : `Hello Chop Express! I'd like an Item 7 catering quote for an upcoming Lagos event.`;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#141210]/15 bg-[#FAF6F0]/95 px-3 py-2.5 backdrop-blur-sm md:hidden">
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onOpenQuote}
          className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#C83E1D] px-3 text-xs font-semibold text-[#FAF6F0]"
        >
          <Calculator className="h-3.5 w-3.5" />
          Instant Quote
        </button>
        <a
          href={buildWhatsAppLink(waMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#141210] px-3 text-xs font-semibold text-[#FAF6F0]"
        >
          <MessageCircle className="h-3.5 w-3.5 text-[#F4A21D]" />
          WhatsApp Now
        </a>
      </div>
    </div>
  );
}
