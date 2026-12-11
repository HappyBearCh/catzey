import Link from 'next/link';
import { LangText } from '@/lib/lang';
import { titleValue } from '@/lib/number-groups';
import { locUniformTitle, locRecordDate, type LocWork, type LocWorkRecord } from '@/lib/collections';

/**
 * How the Library of Congress catalogues a series: the name-title records U.S.
 * libraries file the original and its English translation under. The titles
 * are the Library's, copied as published. The one thing added here is the
 * shelf the Library's own title would put the series on — this reference
 * files by title, and a catalogue heading is a title too.
 */
export function LocWorkPanel({ loc, title, className = '' }: { loc: LocWork; title: string; className?: string }) {
  const uniform = locUniformTitle(loc);
  const ours = titleValue(title);
  const theirs = titleValue(uniform);

  const record = (label: string, r: LocWorkRecord) => {
    const made = locRecordDate(r.lccn);
    return (
      <div className="contents">
        <dt className="text-ink-muted dark:text-parchment/55">{label}</dt>
        <dd className="text-ink dark:text-parchment/90 break-words">
          <LangText text={r.label} />{' '}
          <a href={r.uri} rel="noopener" className="whitespace-nowrap underline decoration-dotted hover:text-gold">
            {r.lccn} ↗
          </a>
          {made && (
            <span className="text-ink-muted dark:text-parchment/55"> · catalogued {made.created.slice(0, 4)}</span>
          )}
        </dd>
      </div>
    );
  };

  const variants = [...new Set([...(loc.work?.variants ?? []), ...(loc.english?.variants ?? [])])].filter(
    (v) => v !== uniform,
  );

  return (
    <section className={`manga-panel p-5 ${className}`} aria-labelledby="loc-work">
      <h2 id="loc-work" className="eyebrow mb-3">
        Library of Congress catalogue record
      </h2>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        {loc.work && record('Original', loc.work)}
        {loc.english && record('In English', loc.english)}
        {variants.length > 0 && (
          <div className="contents">
            <dt className="text-ink-muted dark:text-parchment/55">Also filed as</dt>
            <dd className="text-ink dark:text-parchment/90 break-words"><LangText text={variants.join(' · ')} /></dd>
          </div>
        )}
      </dl>
      <p className="mt-3 text-sm text-ink-2 dark:text-parchment/75">
        U.S. libraries catalogue this series under <em>{uniform}</em>.{' '}
        {theirs === ours ? (
          <>
            That title adds to{' '}
            <Link href={`/number/${theirs}`} className="underline decoration-dotted hover:text-gold">
              {theirs}
            </Link>{' '}
            as well, so the catalogue and this reference shelve it in the same place.
          </>
        ) : (
          <>
            That title adds to{' '}
            <Link href={`/number/${theirs}`} className="underline decoration-dotted hover:text-gold">
              {theirs}
            </Link>
            ; this reference files it by <em>{title}</em>, on{' '}
            <Link href={`/number/${ours}`} className="underline decoration-dotted hover:text-gold">
              {ours}
            </Link>
            .
          </>
        )}
      </p>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        Name-title records from the Library of Congress Name Authority File.{' '}
        <Link href="/open-data#series-records" className="underline decoration-dotted hover:text-gold">
          How they were matched
        </Link>
      </p>
    </section>
  );
}
