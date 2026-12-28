import { X_USERNAME } from '@/lib/social';

// Posting to X as the site's own account, with OAuth 2.0. The owner approves the
// app once at /api/x-connect. X's access tokens last two hours and its refresh
// tokens work once each, so every run trades the stored refresh token for a new
// pair and stores the new one, in the Upstash Redis store connected in Vercel.
// Only the refresh token is kept, and it is useless without the client secret.
export const CALLBACK_URL = 'https://catzye.com/api/x-connect/callback';
export const SCOPES = 'tweet.read tweet.write users.read offline.access';
const TOKEN_KEY = 'x:refresh-token';

const env = (name: string) => process.env[name]?.trim() || null;
export const clientId = () => env('X_CLIENT_ID');

/** The names of any settings still missing, never their values. */
export function missingSettings(): string[] {
  const missing = ['X_CLIENT_ID', 'X_CLIENT_SECRET'].filter((name) => !env(name));
  if (!store()) missing.push('the Redis store');
  return missing;
}

function store() {
  const url = env('KV_REST_API_URL') ?? env('UPSTASH_REDIS_REST_URL');
  const token = env('KV_REST_API_TOKEN') ?? env('UPSTASH_REDIS_REST_TOKEN');
  return url && token ? { url, token } : null;
}

async function redis(...command: string[]): Promise<string | number | null> {
  const db = store();
  if (!db) throw new Error('Redis store not connected');
  const res = await fetch(db.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${db.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Redis ${command[0]} answered ${res.status}`);
  return (await res.json()).result;
}

export const isConnected = async () => (await redis('EXISTS', TOKEN_KEY)) === 1;

/** Marks a post as handled, by its date; false if an earlier run already did. */
export const claimPost = async (key: string) =>
  (await redis('SET', `x:posted:${key}`, '1', 'NX', 'EX', '259200')) === 'OK';
export const releasePost = (key: string) => redis('DEL', `x:posted:${key}`);

// The old token is already spent when this runs, so a lost write would mean
// connecting the account again: try more than once.
async function saveRefreshToken(token: string) {
  for (let attempt = 1; ; attempt++) {
    try {
      await redis('SET', TOKEN_KEY, token);
      return;
    } catch (error) {
      if (attempt === 3) throw error;
    }
  }
}

async function requestTokens(params: Record<string, string>) {
  const basic = Buffer.from(`${env('X_CLIENT_ID')}:${env('X_CLIENT_SECRET')}`).toString('base64');
  const res = await fetch('https://api.x.com/2/oauth2/token', {
    method: 'POST',
    headers: { Authorization: `Basic ${basic}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params).toString(),
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token || !data.refresh_token) {
    const reason = String(data.error ?? 'no token returned');
    throw Object.assign(new Error(`X token request answered ${res.status}: ${reason}`), { reason });
  }
  return { access: String(data.access_token), refresh: String(data.refresh_token) };
}

/**
 * Finishes the one-time approval. Anybody can open the connect page, so the
 * token is kept only if the account that approved is the site's own.
 */
export async function connect(code: string, verifier: string): Promise<boolean> {
  const tokens = await requestTokens({
    grant_type: 'authorization_code',
    code,
    redirect_uri: CALLBACK_URL,
    code_verifier: verifier,
  });
  const res = await fetch('https://api.x.com/2/users/me', {
    headers: { Authorization: `Bearer ${tokens.access}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`X account check answered ${res.status}`);
  const username = String((await res.json()).data?.username ?? '');
  if (username.toLowerCase() !== X_USERNAME.toLowerCase()) return false;
  await saveRefreshToken(tokens.refresh);
  return true;
}

/** A fresh access token, or null if the account has to be connected (again). */
export async function accessToken(): Promise<string | null> {
  const current = await redis('GET', TOKEN_KEY);
  if (!current) return null;
  try {
    const tokens = await requestTokens({ grant_type: 'refresh_token', refresh_token: String(current) });
    await saveRefreshToken(tokens.refresh);
    return tokens.access;
  } catch (error) {
    // X no longer accepts this token: clear it, which reopens /api/x-connect.
    const reason = (error as { reason?: string }).reason;
    if (reason !== 'invalid_grant' && reason !== 'invalid_request') throw error;
    console.error('x-post: the refresh token was refused; connect the account again', error);
    await redis('DEL', TOKEN_KEY);
    return null;
  }
}

export function createPost(text: string, token: string): Promise<Response> {
  return fetch('https://api.x.com/2/tweets', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  });
}
