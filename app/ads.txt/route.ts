import { ADS_TXT } from '@/lib/adsense';

// Fixed at build time by NEXT_PUBLIC_ADSENSE_CLIENT; a 404 until it is set.
export const dynamic = 'force-static';

export function GET() {
  if (!ADS_TXT) return new Response('Not found\n', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  return new Response(ADS_TXT, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
