import { NextResponse, type NextRequest } from 'next/server';
import { connect, isConnected, missingSettings } from '@/lib/x-post';
import { X_HANDLE } from '@/lib/social';

export const dynamic = 'force-dynamic';

// X sends the owner back here after the approval at /api/x-connect.
export async function GET(request: NextRequest) {
  const say = (text: string, status = 200) => {
    const res = new NextResponse(`${text}\n`, { status, headers: { 'Cache-Control': 'no-store' } });
    res.cookies.set('x-connect', '', { path: '/api/x-connect', maxAge: 0 });
    return res;
  };

  const params = request.nextUrl.searchParams;
  const [state, verifier] = (request.cookies.get('x-connect')?.value ?? '').split('.');
  if (!state || !verifier || params.get('state') !== state) {
    return say('This link has expired. Open /api/x-connect again.', 400);
  }
  const code = params.get('code');
  if (!code) return say('The approval was cancelled. Nothing was connected.', 400);
  if (missingSettings().length) return say('Not set up yet.', 503);

  try {
    if (await isConnected()) return say('The X account is already connected.');
    if (!(await connect(code, verifier))) {
      return say(`That was a different X account. Sign in to X as ${X_HANDLE}, then open /api/x-connect again.`, 403);
    }
    return say(`Connected. The daily posts will be published as ${X_HANDLE}.`);
  } catch (error) {
    console.error('x-connect callback:', error);
    return say('X did not accept the connection. Open /api/x-connect and try again.', 502);
  }
}
