import { getUraaNoticesFor, type UraaNotice } from '@/lib/collections';

const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const date = (iso: string) => `${MONTH[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}, ${iso.slice(0, 4)}`;
const SHOWN = 6;

/**
 * Notices of Intent to Enforce a restored U.S. copyright, as the Copyright
 * Office listed them in the Federal Register. On a series page, a title
 * listed with the same years as the series' run says so.
 */
export function UraaNoticesPanel({
  kind,
  slug,
  run,
  className = '',
}: {
  kind: UraaNotice['links'][number]['kind'];
  slug: string;
  /** The series' first and last years, when the page is a series. */
  run?: { start: number | null; end: number | null };
  className?: string;
}) {
  const notices = getUraaNoticesFor(kind, slug);
  if (notices.length === 0) return null;
  const sameRun = (title: string) => {
    const m = title.match(/\((\d{4})-(\d{4})\)$/);
    return !!(m && run?.start && run.end && Number(m[1]) === run.start && Number(m[2]) === run.end);
  };
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby={`uraa-${slug}`}>
      <h2 id={`uraa-${slug}`} className="eyebrow mb-3">
        Copyright restored in the United States
      </h2>
      <p className="text-sm leading-relaxed text-ink-2 dark:text-parchment/80 mb-3">
        From 1996 the Uruguay Round Agreements Act gave back U.S. copyright to foreign works that
        had fallen into the public domain here, mostly for want of American formalities. Owners
        who meant to enforce it against people already using a work filed a notice with the
        Copyright Office, which listed them in the Federal Register.
      </p>
      <ul className="space-y-3 text-sm">
        {notices.map((n) => (
          <li key={`${n.doc}-${n.owner}`}>
            <span className="block text-ink dark:text-parchment/90">{n.owner}</span>
            <span className="block text-ink-2 dark:text-parchment/75">
              {n.titles.slice(0, SHOWN).map((t, i) => (
                <span key={t}>
                  {i > 0 && ' · '}
                  <em>{t}</em>
                  {kind === 'series' && sameRun(t) && ' — the years of the manga’s serialization'}
                </span>
              ))}
              {n.titles.length > SHOWN && ` · and ${n.titles.length - SHOWN} more titles`}
            </span>
            <a href={n.url} rel="noopener" className="inline-block mt-0.5 text-xs underline decoration-dotted hover:text-gold">
              Federal Register, {date(n.date)}, {n.citation} ↗
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        Titles as the Copyright Office printed them. A notice names a title and its owner; it does
        not say which edition or episode.
      </p>
    </section>
  );
}
