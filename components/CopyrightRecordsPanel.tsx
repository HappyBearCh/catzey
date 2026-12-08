import { getCopyrightRecordsFor } from '@/lib/collections';

const day = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** 1988, 1989, 1990, 2000 → "1988–1990, 2000" */
const spans = (years: number[]) => {
  const out: string[] = [];
  for (let i = 0; i < years.length; i++) {
    let j = i;
    while (j + 1 < years.length && years[j + 1] === years[j] + 1) j++;
    out.push(i === j ? `${years[i]}` : `${years[i]}–${years[j]}`);
    i = j;
  }
  return out.join(', ');
};

/**
 * Records the U.S. Copyright Office holds for a series: registrations and
 * recorded documents, in the Office's own words. Renders nothing when none
 * have been picked.
 */
export function CopyrightRecordsPanel({ slug, className = '' }: { slug: string; className?: string }) {
  const records = getCopyrightRecordsFor(slug);
  if (records.length === 0) return null;
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby={`copyright-${slug}`}>
      <h2 id={`copyright-${slug}`} className="eyebrow mb-3">
        In the U.S. Copyright Office
      </h2>
      <ul className="space-y-3 text-sm">
        {records.map((r) => (
          <li key={`${r.number}-${r.title}`}>
            <span className="block text-ink-2 dark:text-parchment/85">
              &ldquo;{r.title}&rdquo;
            </span>
            <span className="block mt-0.5 text-xs text-ink-muted dark:text-parchment/60">
              {r.years ? `Serial, ${spans(r.years)}` : day(r.date)} · {r.kind}
              {r.claimants && <> · claimant {r.claimants}</>} ·{' '}
              <a href={r.url} rel="noopener" className="underline decoration-dotted hover:text-gold">
                {r.number} ↗
              </a>
            </span>
            {r.sameDay && r.sameDay > 1 && (
              <span className="block mt-0.5 text-xs text-ink-muted dark:text-parchment/60">
                One of {r.sameDay} records for this title made the same day.
              </span>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        From the Copyright Office&rsquo;s public records, with titles and names as the Office entered
        them. Registration is voluntary — a work is protected without it — so these are what rights
        holders chose to file, not a full account. A recorded document is a transfer, licence or
        other paper filed against a work.
      </p>
    </section>
  );
}
