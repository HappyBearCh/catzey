import Link from 'next/link';
import { getSmithsonianObjectsFor } from '@/lib/collections';

/** "2010-11" → "November 2010"; anything else as given. */
const when = (d: string) => {
  const m = d.match(/^(\d{4})-(\d{2})$/);
  if (!m) return d;
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, 1)).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
};

/**
 * Objects the Smithsonian's National Museum of American History holds for a
 * series, in the museum's own words. Renders nothing when there are none.
 */
export function SmithsonianObjectsPanel({ slug, className = '' }: { slug: string; className?: string }) {
  const objects = getSmithsonianObjectsFor(slug);
  if (objects.length === 0) return null;
  const sets = [...new Set(objects.map((o) => o.set).filter(Boolean))];
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby={`nmah-${slug}`}>
      <h2 id={`nmah-${slug}`} className="eyebrow mb-3">
        In the National Museum of American History
      </h2>
      <ul className="space-y-3 text-sm">
        {objects.map((o) => (
          <li key={o.id}>
            <span className="block text-ink dark:text-parchment/90">{o.title}</span>
            <span className="block mt-0.5 text-xs text-ink-muted dark:text-parchment/60">
              {[o.objectType, o.date && `made ${when(o.date)}`, o.maker, o.place].filter(Boolean).join(' · ')} ·{' '}
              <a href={o.url} rel="noopener" className="underline decoration-dotted hover:text-gold">
                {o.catalogNumber ?? 'record'} ↗
              </a>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        From Smithsonian Open Access, as the museum catalogues them
        {sets.length === 1 && <> — filed under &ldquo;{sets[0]}&rdquo;</>}
        {objects.every((o) => !o.onView) && <>; not on view</>}.{' '}
        <Link href="/open-data#smithsonian" className="underline decoration-dotted hover:text-gold">
          How these were found
        </Link>
      </p>
    </section>
  );
}
