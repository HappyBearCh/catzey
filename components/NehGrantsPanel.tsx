import { getNehGrantsFor, NEH_DATASET_URL, type NehGrant } from '@/lib/collections';

const dollars = (n: number) => `$${n.toLocaleString('en-US')}`;

/**
 * Grants from the National Endowment for the Humanities that bear on a page:
 * the federal money behind a documentary, a book or a catalogue. Renders
 * nothing when there are none.
 */
export function NehGrantsPanel({
  kind,
  slug,
  className = '',
}: {
  kind: NehGrant['links'][number]['kind'];
  slug: string;
  className?: string;
}) {
  const grants = getNehGrantsFor(kind, slug);
  if (grants.length === 0) return null;
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby={`neh-${slug}`}>
      <h2 id={`neh-${slug}`} className="eyebrow mb-3">
        Funded by the National Endowment for the Humanities
      </h2>
      <ul className="space-y-3 text-sm">
        {grants.map((g) => (
          <li key={g.number}>
            <span className="block text-ink dark:text-parchment/90">
              <em>{g.title}</em>
            </span>
            <span className="block text-ink-2 dark:text-parchment/75">
              {g.year} · {dollars(g.amount)} to {g.institution}
              {g.director && <>, for work directed by {g.director}</>} · {g.program}
            </span>
            {g.description && (
              <span className="block mt-1 text-xs text-ink-muted dark:text-parchment/55 leading-relaxed line-clamp-3">
                {g.description}
              </span>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        From the Endowment&rsquo;s open grant records; {grants.length > 1 ? "grants" : "grant"} {grants.map((g) => g.number).join(', ')}.{' '}
        <a href={NEH_DATASET_URL} rel="noopener" className="underline decoration-dotted hover:text-gold">
          The data ↗
        </a>
      </p>
    </section>
  );
}
