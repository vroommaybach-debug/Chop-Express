import React from 'react';
import Link from 'next/link';
import { ArrowLeft, MapPin } from 'lucide-react';
import BrandLogo from '@/src/components/BrandLogo';

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAF7F2] px-4 py-20 text-center text-[#191817]">
      <BrandLogo size="lg" surface="light" className="mb-6" />
      <p className="font-mono-tabular text-xs font-semibold tracking-wider text-[#C24D00]">
        CHOP EXPRESS · LAGOS DISPATCH
      </p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
        This catering route could not be found.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-[#57514B]">
        Explore our 26 Lagos neighborhood catering hubs, request an instant Item 7 quote, or return
        to the main Chop Express showcase.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg bg-[#F58220] px-5 py-2.5 text-xs font-semibold text-[#191817] transition-colors hover:bg-[#E07010]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Homepage
        </Link>
        <Link
          href="/catering"
          className="inline-flex items-center gap-2 rounded-lg border border-[#191817]/20 bg-white px-5 py-2.5 text-xs font-semibold text-[#191817] transition-colors hover:border-[#F58220]"
        >
          <MapPin className="h-4 w-4 text-[#C24D00]" />
          Browse All 26 Lagos Hubs
        </Link>
      </div>
    </main>
  );
}
