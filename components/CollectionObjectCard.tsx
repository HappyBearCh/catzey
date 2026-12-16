import Link from 'next/link';
import { imageUrl, objectShelf, MUSEUMS, type CollectionObject } from '@/lib/collections';
import { getGroup } from '@/lib/number-groups';

// Words that end in a full stop without ending a sentence.
const ABBREVIATIONS = /\b(?:ca|c|no|nos|vol|vols|st|mt|ft|fig|figs|ed|eds|jr|sr|dr|mr|mrs|ms|e\.g|i\.e|etc|cf|approx|[A-Z])\.$/i;

/**
 * The museum label's first sentence. The full label is the museum's text and is
 * published on its own page, which the card links to; repeating all of it here
 * made the collection pages three-quarters copied text.
 */
function firstSentence(label: string): string {
  const re = /[.!?]["”’)]?(?=\s+["“(]?[A-Z0-9])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(label))) {
    const end = m.index + m[0].length;
    const head = label.slice(0, end);
    if (head.length < 40 || ABBREVIATIONS.test(label.slice(0, m.index + 1))) continue;
    return head;
  }
  return label;
}

/**
 * One picture from the Smithsonian's collections, as the museum publishes it. Every
 * word on the card is the museum's except the shelf line, which is ours.
 */
export function CollectionObjectCard({ obj, eager = false }: { obj: CollectionObject; eager?: boolean }) {
  const shelf = objectShelf(obj);
  // One frame for every picture: hanging scrolls, screens and album leaves
  // differ wildly in shape, and a grid of mismatched heights leaves gaps. The
  // whole image always shows, letterboxed inside the frame.
  const ratio = 1.25;
  const by = [obj.artist, obj.date].filter(Boolean).join(' · ');
  const museum = MUSEUMS[obj.museum];

  return (
    <article id={obj.accession} className="manga-panel h-full flex flex-col scroll-mt-24">
      <a
        href={obj.link}
        className="relative block overflow-hidden bg-paper-2 dark:bg-ground-2 border-b-2 border-[rgb(var(--ink-line))]"
        style={{ aspectRatio: `1 / ${ratio}` }}
        rel="noopener"
        aria-label={`${obj.title} at the ${museum.name}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- served and scaled by the Smithsonian's own image service */}
        <img
          src={imageUrl(obj, 480)}
          alt={obj.alt ? `${obj.title} — ${obj.alt.toLowerCase()}` : obj.title}
          width={480}
          height={Math.round(480 * ratio)}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="absolute inset-0 w-full h-full p-3 object-contain"
        />
      </a>
      <div className="p-4 flex flex-col gap-1.5 flex-1">
        <h3 className="font-display text-base font-semibold leading-snug text-ink dark:text-parchment">
          {obj.title}
        </h3>
        {by && <p className="text-sm text-ink-2 dark:text-parchment/75">{by}</p>}
        {obj.medium && <p className="text-xs text-ink-muted dark:text-parchment/55">{obj.medium}</p>}
        {obj.label && (
          <details className="mt-1 text-sm">
            <summary className="cursor-pointer eyebrow py-1">
              {obj.museum === 'freer' ? 'The museum’s label' : 'The museum’s description'}
            </summary>
            <p className="mt-1 leading-relaxed text-ink-2 dark:text-parchment/75">
              {firstSentence(obj.label)}
              {firstSentence(obj.label) !== obj.label && (
                <>
                  {' '}
                  <a href={obj.link} rel="noopener" className="underline hover:text-gold">
                    Read the full label at the {museum.short} ↗
                  </a>
                </>
              )}
            </p>
          </details>
        )}
        <span className="flex-1" />
        <div className="flex items-center justify-between gap-2 pt-2 mt-1 border-t border-line text-xs">
          <Link
            href={`/number/${shelf.value}`}
            className="inline-flex items-center gap-1.5 py-1 hover:text-gold transition-colors"
            title={shelf.by === 'year' ? `Dated ${shelf.raw}, which reduces to ${shelf.value}` : `Title letters total ${shelf.raw}, which reduces to ${shelf.value}`}
          >
            <span className="sigil sigil-sm" aria-hidden="true">{shelf.value}</span>
            <span>
              {shelf.by === 'year' ? `${shelf.raw} → ` : ''}
              {getGroup(shelf.value).shelf}
            </span>
          </Link>
          <a href={obj.link} rel="noopener" className="py-1 text-ink-muted dark:text-parchment/55 hover:text-gold transition-colors">
            {museum.short} {obj.accession} ↗
          </a>
        </div>
      </div>
    </article>
  );
}
