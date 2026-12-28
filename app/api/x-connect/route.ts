import { createHash, randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { CALLBACK_URL, SCOPES, clientId, isConnected, missingSettings } from '@/lib/x-post';

export const dynamic = 'force-dynamic';

// The owner opens this once to let the site post as its own X account. It is
// closed while an account is connected, and the callback refuses every account
// but the site's, so it needs no password of its own.
export async function GET() {
  const missing = missingSettings();
  if (missing.length) return new Response(`Not set up yet. Missing: ${missing.join(', ')}.\n`, { status: 503 });
  try {
    if (await isConnected()) return new Response('The X account is already connected.\n');
  } catch (error) {
    console.error('x-connect:', error);
    return new Response('The Redis store did not answer. Try again in a minute.\n', { status: 502 });
  }

  const state = randomBytes(24).toString('base64url');
  const verifier = randomBytes(48).toString('base64url');
  const url = new URL('https://x.com/i/oauth2/authorize');
  url.search = Object.entries({
    response_type: 'code',
    client_id: clientId()!,
    redirect_uri: CALLBACK_URL,
    scope: SCOPES,
    state,
    code_challenge: createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 'S256',
  })
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');

  const res = NextResponse.redirect(url);
  res.headers.set('Cache-Control', 'no-store');
  res.cookies.set('x-connect', `${state}.${verifier}`, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/api/x-connect',
    maxAge: 600,
  });
  return res;
}
