import { getNasaMangaFor, NASA_MANGA_PAGES, type NasaManga } from '@/lib/collections';

const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const date = (iso: string) => `${MONTH[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}, ${iso.slice(0, 4)}`;

/** Manga published by NASA itself, on the pages they illustrate. */
export function NasaMangaPanel({
  kind,
  slug,
  className = '',
}: {
  kind: NasaManga['links'][number]['kind'];
  slug: string;
  className?: string;
}) {
  const manga = getNasaMangaFor(kind, slug);
  if (manga.length === 0) return null;
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby={`nasa-${slug}`}>
      <h2 id={`nasa-${slug}`} className="eyebrow mb-3">
        Published by NASA
      </h2>
      {manga.map((m) => (
        <div key={m.title} className="text-sm leading-relaxed text-ink-2 dark:text-parchment/80 space-y-2">
          <p>
            <a href={m.url} rel="noopener" className="font-semibold text-ink dark:text-parchment underline decoration-dotted hover:text-gold">
              <em>{m.title}</em> ↗
            </a>{' '}
            is an educational manga from NASA&rsquo;s {m.mission} mission, a satellite run with the{' '}
            {m.partner}, released {date(m.published)}. {m.why}
          </p>
          <p>
            Its two leads came from a 2013 contest for anime-style characters:{' '}
            {m.characters.map((c, i) => (
              <span key={c.name}>
                {i > 0 && ' and '}&ldquo;{c.name}&rdquo; by {c.designer} ({c.note})
              </span>
            ))}
            . Written by {m.writers.join(' and ')}; drawn by {m.artist}. NASA offers it free to read
            and download.
          </p>
        </div>
      ))}
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        From NASA&rsquo;s{' '}
        <a href={NASA_MANGA_PAGES.feature} rel="noopener" className="underline decoration-dotted hover:text-gold">
          announcement
        </a>{' '}
        and{' '}
        <a href={NASA_MANGA_PAGES.makingOf} rel="noopener" className="underline decoration-dotted hover:text-gold">
          making-of page
        </a>
        .
      </p>
    </section>
  );
}
