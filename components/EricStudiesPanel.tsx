import { getEricStudiesFor, type EricStudy } from '@/lib/collections';

const names = (a: string[]) => {
  const last = a.map((n) => n.split(',')[0].trim());
  return last.length <= 2 ? last.join(' and ') : `${last[0]} and others`;
};

/**
 * Education research on what a page is about, from ERIC, the Department of
 * Education's research index. The one-line summaries are ours.
 */
export function EricStudiesPanel({
  kind,
  slug,
  className = '',
}: {
  kind: EricStudy['links'][number]['kind'];
  slug: string;
  className?: string;
}) {
  const studies = getEricStudiesFor(kind, slug);
  if (studies.length === 0) return null;
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby={`eric-${slug}`}>
      <h2 id={`eric-${slug}`} className="eyebrow mb-3">
        What the research says
      </h2>
      <ul className="space-y-3 text-sm">
        {studies.map((s) => (
          <li key={s.id}>
            <span className="block text-ink-2 dark:text-parchment/85 leading-relaxed">{s.summary}</span>
            <span className="block mt-0.5 text-xs text-ink-muted dark:text-parchment/55">
              {names(s.authors)}, &ldquo;{s.title},&rdquo; <em>{s.source}</em>, {s.year}
              {s.peerReviewed && ' · peer-reviewed'} ·{' '}
              <a href={s.url} rel="noopener" className="underline decoration-dotted hover:text-gold">
                {s.id} in ERIC ↗
              </a>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        From ERIC, the U.S. Department of Education&rsquo;s index of education research. The
        summaries are ours, written from each record&rsquo;s abstract.
      </p>
    </section>
  );
}
