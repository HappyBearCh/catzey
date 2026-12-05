import Link from 'next/link';
import type { LocTerm } from '@/lib/collections';

const SCHEME: Record<LocTerm['scheme'], string> = {
  genreForms: 'Genre/form term',
  subjects: 'Subject heading',
};

/**
 * How the Library of Congress files this idea: the genre/form term or subject
 * heading U.S. libraries catalogue it under, quoted from id.loc.gov. Whether
 * the term is the same concept or only the nearest one is our call, and says so.
 */
export function LocTermsPanel({ terms, className = '' }: { terms: LocTerm[]; className?: string }) {
  if (terms.length === 0) return null;
  // The two schemes often carry the same label; show each label once, keep
  // both links.
  const lead = terms[0];
  const nearest = terms.every((t) => t.relation === 'nearest');
  const note = terms.find((t) => t.note)?.note ?? null;
  const established = terms.find((t) => t.established)?.established ?? null;
  // Subdivided headings ("Libraries--Special collections--Manga") are
  // cataloguing apparatus, not neighbouring ideas; leave them out.
  const neighbours = (list: LocTerm['narrower'], n: number) =>
    [...new Map(list.filter((x) => !x.label.includes('--')).map((x) => [x.label, x])).values()].slice(0, n);
  const narrower = neighbours(terms.flatMap((t) => t.narrower), 8);
  const broader = neighbours(terms.flatMap((t) => t.broader), 4);
  const alt = [...new Set(terms.flatMap((t) => t.altLabels))].slice(0, 6);

  return (
    <section className={`manga-panel p-5 ${className}`} aria-labelledby="loc-terms">
      <h2 id="loc-terms" className="eyebrow mb-3">
        {nearest ? 'Nearest Library of Congress term' : 'Library of Congress term'}
      </h2>
      <p className="font-display text-lg font-semibold text-ink dark:text-parchment">{lead.label}</p>
      {note && <p className="mt-2 text-sm leading-relaxed text-ink-2 dark:text-parchment/80">&ldquo;{note}&rdquo;</p>}
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        {established && (
          <>
            <dt className="text-ink-muted dark:text-parchment/55">Established</dt>
            <dd>{established}</dd>
          </>
        )}
        {broader.length > 0 && (
          <>
            <dt className="text-ink-muted dark:text-parchment/55">Broader</dt>
            <dd>{broader.map((b) => b.label).join(' · ')}</dd>
          </>
        )}
        {narrower.length > 0 && (
          <>
            <dt className="text-ink-muted dark:text-parchment/55">Narrower</dt>
            <dd>{narrower.map((n) => n.label).join(' · ')}</dd>
          </>
        )}
        {alt.length > 0 && (
          <>
            <dt className="text-ink-muted dark:text-parchment/55">Also catalogued as</dt>
            <dd>{alt.join(' · ')}</dd>
          </>
        )}
        <dt className="text-ink-muted dark:text-parchment/55">Records</dt>
        <dd className="flex flex-wrap gap-x-3">
          {terms.map((t) => (
            <a key={t.id} href={t.uri} rel="noopener" className="underline decoration-dotted hover:text-gold">
              {SCHEME[t.scheme]} {t.id} ↗
            </a>
          ))}
        </dd>
      </dl>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        {nearest
          ? 'The Library has no term for this idea itself; this is the closest one U.S. libraries catalogue under. '
          : 'The term U.S. libraries catalogue this under. '}
        <Link href="/open-data#vocabularies" className="underline decoration-dotted hover:text-gold">
          About these terms
        </Link>
      </p>
    </section>
  );
}
