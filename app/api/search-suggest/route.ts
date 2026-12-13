import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { matchReference } from '@/lib/reference-search';
import { GROUP_NUMBERS, getGroup, parseGroupParam, titleValue } from '@/lib/number-groups';

/**
 * A query is often a shelf rather than a word — "7", "ledger", "the ledger".
 * Title matching cannot answer that, so the shelf is prepended as its own
 * result and marked so the client can render it differently.
 */
function shelfSuggestion(q: string) {
  const query = q.trim().toLowerCase();
  const n =
    parseGroupParam(query) ??
    GROUP_NUMBERS.find((g) => {
      const shelf = getGroup(g).shelf.toLowerCase();
      return shelf === query || shelf.replace(/^the /, '') === query;
    });
  if (!n) return null;
  return { slug: `number/${n}`, title: `${n} — ${getGroup(n).shelf}`, category: 'shelf', shelf: n };
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim() ?? '';
  if (q.length < 2) return NextResponse.json({ results: [] });

  try {
    const articles = await prisma.article.findMany({
      where: {
        published: true,
        title: { contains: q, mode: 'insensitive' },
      },
      select: { slug: true, title: true, category: true },
      orderBy: { views: 'desc' },
      take: 6,
    });
    const shelf = shelfSuggestion(q);
    // Reference entries first: a reader typing "naruto" most likely wants the
    // series entry, not an essay that mentions it.
    const refs = matchReference(q, 3).map((h) => ({ slug: h.href.slice(1), title: h.title, category: 'reference', kind: h.kind }));
    const results = articles.map((a) => ({ ...a, shelf: titleValue(a.title) }));
    const all = [...(shelf ? [shelf] : []), ...refs, ...results];
    return NextResponse.json({ results: all.slice(0, 7) });
  } catch {
    return NextResponse.json({ results: [] });
  }
}
