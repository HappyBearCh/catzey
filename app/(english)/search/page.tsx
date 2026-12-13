import type { Metadata } from 'next';
import Link from 'next/link';
import { format } from 'date-fns';
import { searchArticles } from '@/lib/search';
import { getCategoryLabel } from '@/lib/types';
import { GROUP_NUMBERS, getGroup, titleValue, parseGroupParam } from '@/lib/number-groups';
import { matchReference } from '@/lib/reference-search';
import { LangText } from '@/lib/lang';
import { Breadcrumbs } from '@/components/Breadcrumbs';

interface Props {
  searchParams: Promise<{ q?: string }>;
}

export function generateMetadata(): Metadata {
  return {
    title: 'Search',
    robots: { index: false, follow: false },
  };
}

/** A bare group number, or a shelf's name with or without its article. */
function matchShelf(q: string): number | null {
  const query = q.trim().toLowerCase();
  if (!query) return null;
  const asNumber = parseGroupParam(query);
  if (asNumber) return asNumber;
  const named = GROUP_NUMBERS.find((n) => {
    const shelf = getGroup(n).shelf.toLowerCase();
    return shelf === query || shelf.replace(/^the /, '') === query;
  });
  return named ?? null;
}

export default async function SearchPage({ searchParams }: Props) {
  const { q = '' } = await searchParams;
  const results = q.trim().length >= 2 ? await searchArticles(q) : [];

  // A query is often a shelf rather than a word: "7", "the ledger", "ledger".
  // Word search cannot answer that, so the shelf is offered above the results
  // instead of being buried in them.
  const shelfMatch = matchShelf(q);
  const refHits = matchReference(q);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Search', href: '/search' }]} />
      <h1 className="font-display text-3xl md:text-[2.6rem] font-bold tracking-tight leading-tight text-ink dark:text-parchment mb-6">
        Search
      </h1>

      <form method="get" action="/search" className="mb-8" role="search">
        <div className="flex gap-2">
          <input
            name="q"
            defaultValue={q}
            autoFocus
            placeholder="Search the reference, or a number…"
            aria-label="Search the reference"
            type="search"
            className="flex-1 min-w-0 bg-paper dark:bg-ground-2 text-ink dark:text-parchment border-2 border-[rgb(var(--ink-line))] px-4 py-2.5 text-base font-sans placeholder-ink-muted dark:placeholder-parchment/60"
          />
          <button
            type="submit"
            className="bg-ink text-parchment dark:bg-parchment dark:text-ink font-sans font-semibold text-sm px-5 py-2.5 border-2 border-[rgb(var(--ink-line))] hover:bg-seal hover:border-seal hover:text-white transition-colors"
          >
            Search
          </button>
        </div>
      </form>

      {shelfMatch !== null && (
        <Link
          href={`/number/${shelfMatch}`}
          className="group flex items-center gap-4 border border-seal p-4 mb-8 hover:bg-seal/10 transition-colors"
        >
          <span className="sigil sigil-md shrink-0">{shelfMatch}</span>
          <span className="min-w-0">
            <span className="eyebrow block">Shelf</span>
            <span className="block font-display text-xl text-ink dark:text-parchment group-hover:text-gold transition-colors">
              {getGroup(shelfMatch).shelf}
            </span>
            <span className="block text-sm text-ink-muted dark:text-parchment/55">
              {getGroup(shelfMatch).tagline}
            </span>
          </span>
        </Link>
      )}

      {refHits.length > 0 && (
        <section className="mb-10" aria-labelledby="ref-hits">
          <h2 id="ref-hits" className="eyebrow mb-3">In the reference</h2>
          <ul className="border-t border-line">
            {refHits.map((h) => (
              <li key={h.href}>
                <Link href={h.href} className="group flex items-baseline gap-4 py-3 border-b border-line">
                  <span className="w-20 shrink-0 font-sans text-2xs font-semibold uppercase tracking-widest text-ink-muted dark:text-parchment/60">
                    {h.kind}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-lg leading-snug text-ink dark:text-parchment group-hover:text-gold transition-colors">
                      {h.title}
                    </span>
                    {h.note && (
                      <span className="block text-sm text-ink-muted dark:text-parchment/65 line-clamp-1">
                        <LangText text={h.note} />
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {q.trim().length >= 2 && (
        <h2 className="eyebrow mb-2">
          {results.length === 0
            ? refHits.length === 0
              ? `Nothing found for “${q}”`
              : `No essays mention “${q}”`
            : `${results.length} essay${results.length !== 1 ? 's' : ''} for “${q}”`}
        </h2>
      )}

      <div className="divide-y divide-line">
        {results.map((a) => (
          <article key={a.id} className="py-4 flex gap-4">
            {a.imageUrl && (
              <img
                src={a.imageUrl}
                alt=""
                className="w-20 h-14 object-cover rounded-sm flex-shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <span className="flex items-center gap-2">
                <span className="text-2xs font-bold uppercase tracking-wider text-primary">
                  {getCategoryLabel(a.category)}
                </span>
                <Link
                  href={`/number/${titleValue(a.title)}`}
                  className="text-2xs font-bold uppercase tracking-wider text-gold hover:underline"
                >
                  {titleValue(a.title)} · {getGroup(titleValue(a.title)).shelf}
                </Link>
              </span>
              <h3 className="font-display font-semibold text-base leading-snug mt-0.5 text-ink dark:text-parchment">
                <Link href={`/article/${a.slug}`} className="hover:text-gold transition-colors">
                  {a.title}
                </Link>
              </h3>
              <p className="text-sm text-ink-muted dark:text-parchment/65 mt-1 line-clamp-2">{a.excerpt}</p>
              <p className="text-2xs text-ink-muted dark:text-parchment/55 mt-1">
                {format(new Date(a.publishedAt), 'MMMM d, yyyy')}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
