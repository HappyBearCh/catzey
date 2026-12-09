import Link from 'next/link';
import { getCongressionalRecordFor } from '@/lib/collections';

const day = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

const titleCase = (s: string) => s.toLowerCase().replace(/(^|\s)([a-z])/g, (_, p, c: string) => p + c.toUpperCase());

/**
 * Passages of the Congressional Record that name a series: our one-line
 * account, the Record's own words, and the citation. Renders nothing when
 * there are none.
 */
export function CongressionalRecordPanel({ slug, className = '' }: { slug: string; className?: string }) {
  const passages = getCongressionalRecordFor(slug);
  if (passages.length === 0) return null;
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby={`crec-${slug}`}>
      <h2 id={`crec-${slug}`} className="eyebrow mb-3">
        In the Congressional Record
      </h2>
      <ul className="space-y-4 text-sm">
        {passages.map((p) => (
          <li key={p.granule}>
            <span className="block text-ink dark:text-parchment/90">{p.summary}</span>
            <span className="block mt-1 text-xs text-ink-2 dark:text-parchment/75">
              The Record: &ldquo;{p.quotes[0]}&rdquo;
            </span>
            <span className="block mt-1 text-xs text-ink-muted dark:text-parchment/60">
              {titleCase(p.title)}, {day(p.date)}
              {p.citation && <> · {p.citation}</>} ·{' '}
              <a href={p.url} rel="noopener" className="underline decoration-dotted hover:text-gold">
                GovInfo ↗
              </a>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        From the Congressional Record, the official record of debates in Congress. The account is
        ours; the quotation is the Record&rsquo;s.{' '}
        <Link href="/open-data#congressional-record" className="underline decoration-dotted hover:text-gold">
          How this was found
        </Link>
      </p>
    </section>
  );
}
