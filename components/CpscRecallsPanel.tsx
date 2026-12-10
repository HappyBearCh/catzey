import Link from 'next/link';
import { getCpscRecallsFor } from '@/lib/collections';

const day = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/**
 * Consumer Product Safety Commission recalls that name a series: our account,
 * CPSC's own sentence, and the recall notice. Renders nothing when there are none.
 */
export function CpscRecallsPanel({ slug, className = '' }: { slug: string; className?: string }) {
  const recalls = getCpscRecallsFor(slug);
  if (recalls.length === 0) return null;
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby={`cpsc-${slug}`}>
      <h2 id={`cpsc-${slug}`} className="eyebrow mb-3">
        In a product-safety recall
      </h2>
      <ul className="space-y-4 text-sm">
        {recalls.map((r) => (
          <li key={r.recall}>
            <span className="block text-ink dark:text-parchment/90">{r.summary}</span>
            <span className="block mt-1 text-xs text-ink-2 dark:text-parchment/75">CPSC: &ldquo;{r.quote}&rdquo;</span>
            <span className="block mt-1 text-xs text-ink-muted dark:text-parchment/60">
              {r.title}, {day(r.date)} · recall {r.recall} ·{' '}
              <a href={r.url} rel="noopener" className="underline decoration-dotted hover:text-gold">
                CPSC ↗
              </a>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        From the U.S. Consumer Product Safety Commission&rsquo;s recall notices. The account is ours;
        the quotation is CPSC&rsquo;s. A recall does not say whether goods were licensed.{' '}
        <Link href="/open-data#cpsc-recalls" className="underline decoration-dotted hover:text-gold">
          How this was found
        </Link>
      </p>
    </section>
  );
}
