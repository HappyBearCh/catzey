import { ShelfBadge } from '@/components/ShelfBadge';
import type { LocCharacter } from '@/lib/collections';

/**
 * Characters of a series that the Library of Congress keeps a heading for, as
 * it would for a person: "Tsukino, Usagi (Fictitious character)". Each is
 * filed here as any name is, by its letters.
 */
export function LocCharactersPanel({ characters, className = '' }: { characters: LocCharacter[]; className?: string }) {
  if (characters.length === 0) return null;
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby="loc-characters">
      <h2 id="loc-characters" className="eyebrow mb-3">
        Characters in the Library of Congress
      </h2>
      <ul className="space-y-3">
        {characters.map((c) => (
          <li key={c.lccn} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <span className="min-w-0 text-sm">
              <span className="text-ink dark:text-parchment/90">{c.heading}</span>{' '}
              <span className="text-ink-muted dark:text-parchment/55">(Fictitious character)</span>{' '}
              <a href={c.uri} rel="noopener" className="whitespace-nowrap text-xs underline decoration-dotted hover:text-gold">
                {c.lccn} ↗
              </a>
              {c.variants.length > 0 && (
                <span className="block text-xs text-ink-muted dark:text-parchment/55">
                  Also filed as {c.variants.join(' · ')}
                </span>
              )}
            </span>
            <ShelfBadge title={c.heading} className="shrink-0" />
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55 leading-relaxed">
        The Library keeps a heading for a fictional character the way it does for a person, so
        that every book about them files in one place. The badge is the shelf the name reaches
        here. It is the same in either order, since only the letters count.
      </p>
    </section>
  );
}
