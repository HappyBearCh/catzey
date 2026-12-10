import Link from 'next/link';
import { getExhibitionNoticesFor } from '@/lib/collections';

const day = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/**
 * Exhibitions of these artists lent into the United States from abroad, from
 * the State Department's notices in the Federal Register. Renders nothing
 * when there are none.
 */
export function ExhibitionNoticesPanel({ group, className = '' }: { group: string; className?: string }) {
  const notices = getExhibitionNoticesFor(group);
  if (notices.length === 0) return null;
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby={`exhibitions-${group}`}>
      <h2 id={`exhibitions-${group}`} className="eyebrow mb-3">
        Lent from abroad for U.S. exhibitions
      </h2>
      <ul className="space-y-3 text-sm">
        {notices.map((n) => (
          <li key={n.doc}>
            <span className="block text-ink dark:text-parchment/90">
              <em>{n.exhibition}</em>, at {n.venue}
              {n.dates && <span className="text-ink-2 dark:text-parchment/75">, {n.dates}</span>}
            </span>
            <span className="block mt-1 text-xs text-ink-muted dark:text-parchment/60">
              State Department notice, {n.citation} ({day(n.date)}) ·{' '}
              <a href={n.url} rel="noopener" className="underline decoration-dotted hover:text-gold">
                Federal Register ↗
              </a>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        Before borrowed works go on show, the State Department can declare them culturally
        significant, which protects them from seizure while in the United States. Exhibition
        titles, venues and dates are the notices&rsquo; own.{' '}
        <Link href="/open-data#exhibition-notices" className="underline decoration-dotted hover:text-gold">
          How these were found
        </Link>
      </p>
    </section>
  );
}
