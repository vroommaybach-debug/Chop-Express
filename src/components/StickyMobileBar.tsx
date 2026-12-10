'use client';

import React from 'react';
import { Calculator, MessageCircle } from 'lucide-react';
import { useStorefront } from '@/src/context/StorefrontContext';

interface StickyMobileBarProps {
  onOpenQuote: () => void;
  areaName?: string;
}

export default function StickyMobileBar({ onOpenQuote, areaName }: StickyMobileBarProps) {
  const { buildWhatsAppUrl } = useStorefront();
  const waMessage = areaName
    ? `Hello Chop Express! I'd like to inquire about event catering in ${areaName}, Lagos.`
    : `Hello Chop Express! I'd like an Item 7 catering quote for an upcoming Lagos event.`;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#191817]/15 bg-white/95 px-3 py-2 backdrop-blur-sm md:hidden">
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onOpenQuote}
          className="inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#F58220] px-2.5 text-[11px] font-bold text-[#191817] transition-colors hover:bg-[#E07010]"
        >
          <Calculator className="h-3.5 w-3.5" />
          Instant Quote
        </button>
        <a
          href={buildWhatsAppUrl(waMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#191817] px-2.5 text-[11px] font-semibold text-[#FAF7F2]"
        >
          <MessageCircle className="h-3.5 w-3.5 text-[#F58220]" />
          WhatsApp Now
        </a>
      </div>
    </div>
  );
}
