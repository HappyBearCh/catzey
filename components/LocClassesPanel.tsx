import Link from 'next/link';
import { classMonth, getLocClassesForGlossary } from '@/lib/collections';

/**
 * Where an American research library shelves this kind of book: the Library
 * of Congress Classification numbers for it, with the month each was made.
 * Renders nothing when the entry has none.
 */
export function LocClassesPanel({ slug, className = '' }: { slug: string; className?: string }) {
  const classes = getLocClassesForGlossary(slug);
  if (classes.length === 0) return null;
  return (
    <section className={`manga-panel p-5 ${className}`} aria-labelledby="loc-classes">
      <h2 id="loc-classes" className="eyebrow mb-3">
        Where the Library of Congress shelves it
      </h2>
      <ul className="space-y-3 text-sm">
        {classes.map((c) => (
          <li key={c.code}>
            <a href={c.uri} rel="noopener" className="font-display text-lg font-semibold text-ink dark:text-parchment hover:text-gold">
              {c.code.replace('-', '–')}
            </a>
            <span className="block text-ink-2 dark:text-parchment/80">{c.role}</span>
            <span className="block text-xs text-ink-muted dark:text-parchment/55 leading-relaxed">
              {c.hierarchy.slice(1).join(' › ')}
              {c.created && <> · number made {classMonth(c.created)}</>}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55 leading-relaxed">
        A library shelves a book by its subject; this reference shelves it by the letters of its
        title. See the{' '}
        <Link href="/open-data#timeline" className="underline decoration-dotted hover:text-gold">
          timeline
        </Link>{' '}
        for when the Library named and shelved manga.
      </p>
    </section>
  );
}
