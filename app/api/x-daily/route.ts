import type { NextRequest } from 'next/server';
import posts from '@/data/x-posts.json';
import { accessToken, claimDay, createPost, missingSettings, releaseDay } from '@/lib/x-post';

// Called once a day by the cron in vercel.json, which sends CRON_SECRET as a
// bearer token. It publishes the post dated today (UTC) in data/x-posts.json and
// does nothing on a day without one. The day is claimed first, so a cron that
// fires twice posts once. Add ?preview=1 to see the post without sending it.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  const date = new Date().toISOString().slice(0, 10);
  const answer = (status: string, code = 200) => {
    if (code !== 200) console.error(`x-daily ${date}: ${status}`);
    return Response.json({ date, status }, { status: code });
  };

  const post = posts.find((p) => p.date === date);
  if (!post) return answer('no post for this date');
  if (request.nextUrl.searchParams.has('preview')) return Response.json({ date, status: 'preview', text: post.text });

  const missing = missingSettings();
  if (missing.length) return answer(`not set up: ${missing.join(', ')}`, 503);

  try {
    if (!(await claimDay(date))) return answer('already handled today');
    const token = await accessToken();
    if (!token) {
      await releaseDay(date);
      return answer('the X account is not connected: open /api/x-connect', 503);
    }
    const res = await createPost(post.text, token);
    if (!res.ok) {
      const body = (await res.text()).slice(0, 500);
      await releaseDay(date);
      return answer(`X answered ${res.status}: ${body}`, 502);
    }
    return answer('posted');
  } catch (error) {
    console.error(`x-daily ${date}:`, error);
    return answer('request failed', 502);
  }
}
