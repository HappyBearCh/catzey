import { getCourtRecordsFor } from '@/lib/collections';

const day = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/**
 * Federal court records bearing on a page, from GovInfo: the court's own
 * docket line, with our one-sentence note on the procedure. Renders nothing
 * when there are none.
 */
export function CourtRecordsPanel({
  kind,
  slug,
  className = '',
}: {
  kind: 'learn' | 'glossary';
  slug: string;
  className?: string;
}) {
  const records = getCourtRecordsFor(kind, slug);
  if (records.length === 0) return null;
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby={`courts-${slug}`}>
      <h2 id={`courts-${slug}`} className="eyebrow mb-3">
        In the federal courts
      </h2>
      <ul className="space-y-3 text-sm">
        {records.map((r) => (
          <li key={r.id}>
            <span className="block text-xs text-ink-muted dark:text-parchment/60">
              {day(r.date)} · {r.court} · No. {r.caseNumber}
            </span>
            <span className="block mt-0.5 text-ink-2 dark:text-parchment/85">
              <em>{r.title}</em>: &ldquo;{r.docket}&rdquo;
            </span>
            <span className="block mt-0.5 text-ink-2 dark:text-parchment/75 leading-relaxed">{r.gloss}</span>
            <a href={r.url} rel="noopener" className="inline-block mt-0.5 text-xs underline decoration-dotted hover:text-gold">
              The order at GovInfo ↗
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        From the U.S. Courts opinions published on GovInfo. The quoted line is the court&rsquo;s
        docket entry; the note under it is ours. The entries do not name the sites concerned, and
        we have not read beyond them.
      </p>
    </section>
  );
}
