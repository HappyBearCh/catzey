import Link from 'next/link';
import { LangText } from '@/lib/lang';
import { formatLocDate, getLocMagazineRecords, type LocMagazineRecord } from '@/lib/collections';
import { getWork } from '@/lib/education';

const ROLE: Record<LocMagazineRecord['role'], string> = {
  magazine: 'The magazine',
  department: 'Its editors',
  line: 'Its paperback line',
  organization: 'Its heading',
};

/**
 * How the Library of Congress files a manga magazine: the magazine itself,
 * when it has a record, its editorial department, and the paperback line its
 * series are collected in — which is what American libraries actually hold.
 * Each record says when it was made, by which library, and from which book.
 */
export function LocMagazinePanel({ slug, className = '' }: { slug: string; className?: string }) {
  const records = getLocMagazineRecords(slug);
  if (records.length === 0) return null;
  const hasMagazine = records.some((r) => r.role === 'magazine' || r.role === 'organization');

  return (
    <section className={`manga-panel p-5 ${className}`} aria-labelledby="loc-magazine">
      <h2 id="loc-magazine" className="eyebrow mb-3">
        In the Library of Congress
      </h2>
      <ul className="space-y-4 text-sm">
        {records.map((r) => {
          const work = r.citedSeries ? getWork(r.citedSeries) : null;
          return (
            <li key={r.lccn}>
              <span className="block text-xs text-ink-muted dark:text-parchment/55">{ROLE[r.role]}</span>
              <span className="text-ink dark:text-parchment/90 font-semibold">{r.heading}</span>
              {r.native && <span className="text-ink-2 dark:text-parchment/70"> <LangText text={r.native} /></span>}{' '}
              <a href={r.uri} rel="noopener" className="whitespace-nowrap text-xs underline decoration-dotted hover:text-gold">
                {r.lccn} ↗
              </a>
              <span className="block text-xs text-ink-2 dark:text-parchment/70 leading-relaxed">
                {r.created && <>Record made {formatLocDate(r.created)}</>}
                {r.madeBy && <>, by {r.isLoc ? 'the Library of Congress' : r.madeBy}</>}
                {r.citedFrom && (
                  <>
                    {' '}
                    — from{' '}
                    {work ? (
                      <Link href={`/wiki/series/${work.slug}`} className="underline decoration-dotted hover:text-gold">
                        {r.citedFrom}
                      </Link>
                    ) : (
                      <em>{r.citedFrom}</em>
                    )}
                  </>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      {!hasMagazine && (
        <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55 leading-relaxed">
          The Library has no record for the magazine itself. American libraries collect the
          paperback volumes a series is gathered into, not the weekly or monthly issues, so it is
          the paperback line that gets a heading.
        </p>
      )}
    </section>
  );
}
