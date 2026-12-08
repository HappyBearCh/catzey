import { getEricStudiesFor, getPubmedStudiesFor } from '@/lib/collections';

type Kind = 'learn' | 'glossary' | 'series' | 'collection';

const names = (a: string[]) => {
  const last = a.map((n) => n.split(/,| /)[0].trim());
  return last.length === 0 ? '' : last.length <= 2 ? last.join(' and ') : `${last[0]} and others`;
};

/**
 * Research on what a page is about, from two federal indexes: ERIC (the
 * Department of Education's) and PubMed (the National Library of
 * Medicine's). The one-line summaries are ours.
 */
export function EricStudiesPanel({ kind, slug, className = '' }: { kind: Kind; slug: string; className?: string }) {
  const studies = [
    ...(kind === 'learn' || kind === 'glossary'
      ? getEricStudiesFor(kind, slug).map((s) => ({ ...s, index: 'ERIC' as const, label: `${s.id} in ERIC` }))
      : []),
    ...getPubmedStudiesFor(kind, slug).map((s) => ({
      ...s,
      peerReviewed: false,
      index: 'PubMed' as const,
      label: `PMID ${s.id}`,
    })),
  ].sort((a, b) => b.year - a.year);
  if (studies.length === 0) return null;
  const indexes = [...new Set(studies.map((s) => s.index))];
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby={`research-${slug}`}>
      <h2 id={`research-${slug}`} className="eyebrow mb-3">
        What the research says
      </h2>
      <ul className="space-y-3 text-sm">
        {studies.map((s) => (
          <li key={s.url}>
            <span className="block text-ink-2 dark:text-parchment/85 leading-relaxed">{s.summary}</span>
            <span className="block mt-0.5 text-xs text-ink-muted dark:text-parchment/55">
              {names(s.authors)}, &ldquo;{s.title},&rdquo; <em>{s.source}</em>, {s.year}
              {s.peerReviewed && ' · peer-reviewed'} ·{' '}
              <a href={s.url} rel="noopener" className="underline decoration-dotted hover:text-gold">
                {s.label} ↗
              </a>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        From {indexes
          .map((i) =>
            i === 'ERIC'
              ? 'ERIC, the U.S. Department of Education’s index of education research'
              : 'PubMed, the National Library of Medicine’s index of medical research',
          )
          .join(', and ')}
        . The summaries are ours, written from each record&rsquo;s abstract.
      </p>
    </section>
  );
}
