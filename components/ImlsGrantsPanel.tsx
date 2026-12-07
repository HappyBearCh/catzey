import { getImlsGrantsFor, IMLS_DATASET_URL, type ImlsGrant } from '@/lib/collections';

const dollars = (n: number) => `$${n.toLocaleString('en-US')}`;

/**
 * Awards from the Institute of Museum and Library Services — the federal
 * agency that funds America's libraries and museums — that bear on a page.
 * Renders nothing when there are none.
 */
export function ImlsGrantsPanel({
  kind,
  slug,
  className = '',
}: {
  kind: ImlsGrant['links'][number]['kind'];
  slug: string;
  className?: string;
}) {
  const grants = getImlsGrantsFor(kind, slug);
  if (grants.length === 0) return null;
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby={`imls-${slug}`}>
      <h2 id={`imls-${slug}`} className="eyebrow mb-3">
        Funded by the Institute of Museum and Library Services
      </h2>
      <ul className="space-y-3 text-sm">
        {grants.map((g) => (
          <li key={g.logNumber}>
            <span className="block text-ink-2 dark:text-parchment/75">
              {g.fiscalYear} · {dollars(g.amount)} to {g.institution}, {g.city}, {g.state} · {g.program}
            </span>
            <span className="block mt-1 text-ink-2 dark:text-parchment/80 leading-relaxed">{g.description}</span>
            <a href={g.url} rel="noopener" className="inline-block mt-1 text-xs underline decoration-dotted hover:text-gold">
              {g.logNumber} at IMLS ↗
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        From the Institute&rsquo;s public award records; the description is its own.{' '}
        <a href={IMLS_DATASET_URL} rel="noopener" className="underline decoration-dotted hover:text-gold">
          The data ↗
        </a>
      </p>
    </section>
  );
}
