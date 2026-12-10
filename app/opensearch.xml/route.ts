import { NextRequest } from 'next/server';
import { SITE_CONFIG } from '@/src/config/site';

export const dynamic = 'force-dynamic';

function resolveRequestOrigin(req: NextRequest): string {
  const rawHost = req.headers.get('x-forwarded-host') || req.headers.get('host') || '';
  const proto = req.headers.get('x-forwarded-proto') === 'http' ? 'http' : 'https';
  if (/^[a-z0-9.-]+(?::\d+)?$/i.test(rawHost) && !rawHost.startsWith('127.0.0.1') && !rawHost.startsWith('localhost')) {
    return `${proto}://${rawHost}`;
  }
  return SITE_CONFIG.siteUrl.replace(/\/+$/, '');
}

export async function GET(req: NextRequest) {
  const origin = resolveRequestOrigin(req);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<OpenSearchDescription xmlns="http://a9.com/-/spec/opensearch/1.1/">
  <ShortName>Chop Express</ShortName>
  <Description>Search Chop Express catering across 26 Lagos Island and Mainland hubs.</Description>
  <InputEncoding>UTF-8</InputEncoding>
  <Image width="16" height="16" type="image/png">${origin}${SITE_CONFIG.logoUrl}</Image>
  <Url type="text/html" method="get" template="${origin}/catering?q={searchTerms}" />
  <moz:SearchForm xmlns:moz="http://www.mozilla.org/2006/browser/search/">${origin}/catering</moz:SearchForm>
</OpenSearchDescription>
`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/opensearchdescription+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
