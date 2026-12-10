import Link from 'next/link';
import { getRoyaltyProceedingsFor } from '@/lib/collections';

const day = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/**
 * Federal Register orders dividing cable-retransmission royalties that discuss
 * a series: our account, the order's own words, and its citation. Renders
 * nothing when there are none.
 */
export function RoyaltyProceedingsPanel({ slug, className = '' }: { slug: string; className?: string }) {
  const orders = getRoyaltyProceedingsFor(slug);
  if (orders.length === 0) return null;
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby={`royalty-${slug}`}>
      <h2 id={`royalty-${slug}`} className="eyebrow mb-3">
        In a cable-royalty proceeding
      </h2>
      <ul className="space-y-4 text-sm">
        {orders.map((o) => (
          <li key={o.doc}>
            <span className="block text-ink dark:text-parchment/90">{o.summary}</span>
            <span className="block mt-1 text-xs text-ink-2 dark:text-parchment/75">The order: &ldquo;{o.quote}&rdquo;</span>
            <span className="block mt-1 text-xs text-ink-muted dark:text-parchment/60">
              {o.title}, {o.docket}, {o.citation} ({day(o.date)}) ·{' '}
              <a href={o.url} rel="noopener" className="underline decoration-dotted hover:text-gold">
                Federal Register ↗
              </a>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        From orders of the Library of Congress published in the Federal Register. The account is
        ours; the quotations are the orders&rsquo;.{' '}
        <Link href="/open-data#royalty-proceedings" className="underline decoration-dotted hover:text-gold">
          How this was found
        </Link>
      </p>
    </section>
  );
}
