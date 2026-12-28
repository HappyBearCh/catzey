import type { NextRequest } from 'next/server';
import posts from '@/data/x-posts.json';
import { accessToken, claimPost, createPost, missingSettings, releasePost } from '@/lib/x-post';

// Called once a day by the cron in vercel.json, which sends CRON_SECRET as a
// bearer token. It publishes the post dated today (UTC) in data/x-posts.json and
// does nothing on a day without one. The post is claimed first, so a cron that
// fires twice posts it once. A date may have more than one post: each run sends
// the next. Add ?preview=1 to see the posts without sending them.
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

  const today = posts.filter((p) => p.date === date);
  if (!today.length) return answer('no post for this date');
  if (request.nextUrl.searchParams.has('preview')) return Response.json({ date, status: 'preview', texts: today.map((p) => p.text) });

  const missing = missingSettings();
  if (missing.length) return answer(`not set up: ${missing.join(', ')}`, 503);

  try {
    let claim = '';
    let text = '';
    for (const [i, post] of today.entries()) {
      const key = i === 0 ? date : `${date}:${i + 1}`;
      if (await claimPost(key)) {
        claim = key;
        text = post.text;
        break;
      }
    }
    if (!claim) return answer('already handled today');
    const token = await accessToken();
    if (!token) {
      await releasePost(claim);
      return answer('the X account is not connected: open /api/x-connect', 503);
    }
    const res = await createPost(text, token);
    if (!res.ok) {
      const body = (await res.text()).slice(0, 500);
      await releasePost(claim);
      return answer(`X answered ${res.status}: ${body}`, 502);
    }
    return answer('posted');
  } catch (error) {
    console.error(`x-daily ${date}:`, error);
    return answer('request failed', 502);
  }
}
