import type { Metadata } from 'next';
import { Fraunces, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { SITE_CONFIG } from '@/src/config/site';
import AppProviders from '@/src/components/AppProviders';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

const DEFAULT_TITLE = 'Chop Express — Lagos Event Catering & Item 7 Mastery';
const DEFAULT_DESCRIPTION =
  'Book Lagos party & corporate catering with smoky Party Jollof, live small chops & uniformed servers across 26 hubs. Get an instant quote.';

const EXTENSION_GUARD_SCRIPT = `
(function() {
  if (typeof window === 'undefined') return;
  function isExtensionNoise(val) {
    if (!val) return false;
    var s = String(val).toLowerCase();
    return (
      s.indexOf('metamask') !== -1 ||
      s.indexOf('chrome-extension://') !== -1 ||
      s.indexOf('moz-extension://') !== -1 ||
      s.indexOf('safari-extension://') !== -1 ||
      s.indexOf('inpage.js') !== -1
    );
  }
  window.addEventListener('error', function(e) {
    if (isExtensionNoise(e.message) || isExtensionNoise(e.filename) || (e.error && isExtensionNoise(e.error.stack || e.error.message))) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
  window.addEventListener('unhandledrejection', function(e) {
    var r = e.reason;
    var text = r && (r.stack || r.message) ? (r.message + ' ' + r.stack) : String(r || '');
    if (isExtensionNoise(text)) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
  var origConsoleError = console.error;
  console.error = function() {
    for (var i = 0; i < arguments.length; i++) {
      var arg = arguments[i];
      var str = arg && (arg.stack || arg.message) ? (arg.message + ' ' + arg.stack) : String(arg || '');
      if (isExtensionNoise(str)) return;
    }
    return origConsoleError.apply(console, arguments);
  };
})();
`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  keywords: [
    'Lagos event catering',
    'Item 7 catering Lagos',
    'Party Jollof catering Nigeria',
    'corporate catering Victoria Island',
    'wedding catering Lekki Phase 1',
    'small chops live station Lagos',
    'Owambe catering Lagos',
    'Chop Express Lagos',
  ],
  authors: [{ name: SITE_CONFIG.brandName, url: SITE_CONFIG.siteUrl }],
  creator: SITE_CONFIG.brandName,
  publisher: SITE_CONFIG.brandName,
  category: 'Catering & Food Service',
  icons: {
    icon: SITE_CONFIG.logoUrl,
    apple: SITE_CONFIG.logoUrl,
  },
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    type: 'website',
    locale: 'en_NG',
    url: '/',
    siteName: SITE_CONFIG.brandName,
    images: [
      {
        url: SITE_CONFIG.ogImageUrl,
        width: 1200,
        height: 800,
        alt: 'Steaming Nigerian Smoky Party Jollof & Party Catering by Chop Express Lagos',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [SITE_CONFIG.ogImageUrl],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <link
          rel="search"
          type="application/opensearchdescription+xml"
          title="Chop Express Lagos Catering"
          href="/opensearch.xml"
        />
        <link rel="alternate" type="text/plain" title="Chop Express AI Index" href="/llms.txt" />
        <script dangerouslySetInnerHTML={{ __html: EXTENSION_GUARD_SCRIPT }} />
      </head>
      <body suppressHydrationWarning className="bg-[#FAF7F2] text-[#191817] antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
