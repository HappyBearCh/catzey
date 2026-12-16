import Link from 'next/link';
import { LangText } from '@/lib/lang';
import { formatLocDate, locYear, locRecordDate, libraryName, BORROWED_RECORDS, type LocAuthority } from '@/lib/collections';

/**
 * What the Library of Congress records about a creator, quoted from its Name
 * Authority File. Shown as the national library's record, not ours — where it
 * and the profile differ, both stay visible and the difference is stated.
 */
export function LocAuthorityPanel({
  authority,
  bornYear,
  className = '',
}: {
  authority: LocAuthority;
  bornYear: number | null;
  className?: string;
}) {
  const born = formatLocDate(authority.birthDate);
  const died = formatLocDate(authority.deathDate);
  const locBorn = locYear(authority.birthDate);
  const differs = bornYear && locBorn && bornYear !== locBorn;
  const roles = [...authority.occupations, ...authority.fields].slice(0, 4);
  const made = locRecordDate(authority.lccn);
  const borrowed = BORROWED_RECORDS[authority.lccn];

  const rows: [string, React.ReactNode][] = [
    ['Authorized heading', authority.heading],
    ...(authority.nativeLabels.length > 0 ? [['Non-Latin forms', authority.nativeLabels.join(' · ')] as [string, string]] : []),
    ...(born ? [['Born', born] as [string, string]] : []),
    ...(died ? [['Died', died] as [string, string]] : []),
    ...(authority.birthPlace ? [['Birthplace', authority.birthPlace] as [string, string]] : []),
    ...(roles.length > 0 ? [['Described as', roles.join(', ')] as [string, string]] : []),
    ...(made ? [['First catalogued', `${formatLocDate(made.created)}, by ${libraryName(made)}`] as [string, string]] : []),
    [
      'LCCN',
      <a key="lccn" href={authority.uri} rel="noopener" className="underline decoration-dotted hover:text-gold">
        {authority.lccn} ↗
      </a>,
    ],
  ];

  return (
    <section className={`manga-panel p-5 ${className}`} aria-labelledby="loc-authority">
      <h2 id="loc-authority" className="eyebrow mb-3">
        Library of Congress name authority
      </h2>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-ink-muted dark:text-parchment/55">{k}</dt>
            <dd className="text-ink dark:text-parchment/90 break-words">{typeof v === 'string' ? <LangText text={v} /> : v}</dd>
          </div>
        ))}
      </dl>
      {authority.evidence && (
        <p className="mt-3 text-sm text-ink-2 dark:text-parchment/75">
          Matched individually on the record&rsquo;s own citation: <em><LangText text={authority.evidence} /></em>.
        </p>
      )}
      {borrowed && <p className="mt-3 text-sm text-ink-2 dark:text-parchment/75">{borrowed}</p>}
      {differs && (
        <p className="mt-3 text-sm text-ink-2 dark:text-parchment/75">
          The Library of Congress gives {locBorn} as the birth year; this profile has {bornYear}.
        </p>
      )}
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        The record U.S. libraries use to identify this person in catalogues.{' '}
        <Link href="/open-data#library-of-congress" className="underline decoration-dotted hover:text-gold">
          How it was matched
        </Link>
      </p>
    </section>
  );
}
