import Link from 'next/link';
import { getFederalAwardsFor, type FederalAward } from '@/lib/collections';

const dollars = (n: number) => `$${n.toLocaleString('en-US')}`;

/**
 * Federal awards, from USAspending.gov, that paid for the thing a page is
 * about. Renders nothing when there are none.
 */
export function FederalAwardsPanel({
  kind,
  slug,
  className = '',
}: {
  kind: FederalAward['links'][number]['kind'];
  slug: string;
  className?: string;
}) {
  const awards = getFederalAwardsFor(kind, slug);
  if (awards.length === 0) return null;
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby={`federal-${slug}`}>
      <h2 id={`federal-${slug}`} className="eyebrow mb-3">
        In the federal spending record
      </h2>
      <ul className="space-y-3 text-sm">
        {awards.map((a) => (
          <li key={a.id}>
            <span className="block text-ink dark:text-parchment/90">{a.summary}</span>
            <span className="block text-ink-2 dark:text-parchment/75">
              {a.date.slice(0, 4)} · {dollars(a.amount)} {a.kind === 'contract' ? 'contract' : 'grant'} from the{' '}
              {a.office ? `${a.agency} (${a.office.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())})` : a.agency} to{' '}
              {a.recipient}
              {a.place && `, ${a.place.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}`}
            </span>
            <span className="block mt-1 text-xs text-ink-muted dark:text-parchment/55">
              Recorded as &ldquo;{a.description}&rdquo; ·{' '}
              <a href={a.url} rel="noopener" className="underline decoration-dotted hover:text-gold">
                {a.piid} on {a.source === 'nsf' ? 'NSF' : 'USAspending'} ↗
              </a>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        From USAspending.gov, the Treasury&rsquo;s public record of federal spending.{' '}
        <Link href="/open-data#federal-awards" className="underline decoration-dotted hover:text-gold">
          Every award that names manga
        </Link>
      </p>
    </section>
  );
}
