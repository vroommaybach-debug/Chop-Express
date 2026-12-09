import { NextRequest } from 'next/server';
import {
  getPublicStorefrontSnapshot,
  subscribePublicStorefront,
  type PublicStorefrontSnapshot,
} from '@/src/lib/serverStore';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const encoder = new TextEncoder();

  let cleanup: (() => void) | null = null;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false;

      const sendSnapshot = (snap: PublicStorefrontSnapshot) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`event: storefront\ndata: ${JSON.stringify(snap)}\n\n`));
        } catch {
          closed = true;
        }
      };

      sendSnapshot(getPublicStorefrontSnapshot());

      const unsubscribe = subscribePublicStorefront((snap) => {
        sendSnapshot(snap);
      });

      const keepalive = setInterval(() => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(': keepalive\n\n'));
        } catch {
          closed = true;
        }
      }, 25000);

      cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(keepalive);
        unsubscribe();
      };

      req.signal.addEventListener('abort', () => {
        cleanup?.();
      });
    },
    cancel() {
      cleanup?.();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
