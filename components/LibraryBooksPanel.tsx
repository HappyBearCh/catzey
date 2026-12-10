import Link from 'next/link';
import { getLibraryBooksForCreator, getLibraryBooksForSeries, getLibraryBooksForTerm } from '@/lib/collections';

/**
 * Books in the Smithsonian Libraries whose catalogue record names this
 * creator — as author or as subject — or whose title names this series.
 * Renders nothing when there are none.
 */
export function LibraryBooksPanel({
  slug,
  of = 'creator',
  className = '',
}: {
  slug: string;
  of?: 'creator' | 'series' | 'term';
  className?: string;
}) {
  const books =
    of === 'series' ? getLibraryBooksForSeries(slug) : of === 'term' ? getLibraryBooksForTerm(slug) : getLibraryBooksForCreator(slug);
  if (books.length === 0) return null;
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby="smithsonian-books">
      <h2 id="smithsonian-books" className="eyebrow mb-3">
        In the Smithsonian Libraries
      </h2>
      <ul className="space-y-2 text-sm">
        {books.map((b) => (
          <li key={b.id} className="text-ink dark:text-parchment/90">
            <em>{b.title}</em>
            {b.by && <span className="text-ink-2 dark:text-parchment/70"> — {b.by}</span>}
            {b.date && <span className="text-ink-muted dark:text-parchment/55"> · {b.date}</span>}{' '}
            <a href={b.link} rel="noopener" className="whitespace-nowrap text-xs underline decoration-dotted hover:text-gold">
              record ↗
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        {of === 'series'
          ? 'Catalogue records whose title names this series.'
          : of === 'term'
          ? 'Books whose title uses this word.'
          : 'Catalogue records that name this creator as author or subject.'}{' '}
        <Link href="/collections/books" className="underline decoration-dotted hover:text-gold">
          More books on manga in the Smithsonian Libraries
        </Link>
        .
      </p>
    </section>
  );
}
