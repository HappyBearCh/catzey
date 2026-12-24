import Link from 'next/link';
import { LangText } from '@/lib/lang';
import { composeReading, type TextKind } from '@/lib/numerologize';
import { getGroup } from '@/lib/number-groups';

interface Props {
  /** The exact string being reduced — a category label, a genre, a tag, a name. */
  title: string;
  kind?: TextKind;
  /** What the title names, for the eyebrow: "category", "genre", "season". */
  label?: string;
  entities?: string[];
  /** The note written for this page's numbers, where it has one. */
  written?: string;
  /** Hash seed; pass a slug where one exists so the wording is stable. */
  seed?: string;
  className?: string;
}

/**
 * The reading of a page that has no stored body to write into.
 *
 * Articles, glossary entries and the rest carry their reading inside their own
 * text, put there by scripts/numerologize.ts. Index pages — a category, a genre,
 * a season, a tag — have no such text: they are assembled from a label and a
 * query. This prints the same working for them, with a written note where one
 * exists and no stock sentence where one does not.
 */
export function NumberReading({
  title,
  kind = 'section',
  label = 'section',
  entities,
  written,
  seed,
  className = '',
}: Props) {
  const reading = composeReading({ title, kind, entities, seed: seed ?? title });
  const n = reading.numbers.value;
  const group = getGroup(n);

  return (
    <section
      className={`border-y border-line py-6 ${className}`}
      aria-label={`Numerological reading of ${title}`}
    >
      <div className="flex items-start gap-5">
        <Link
          href={`/number/${n}`}
          className="sigil sigil-lg shrink-0 hover:opacity-75 transition-opacity"
          aria-label={`Filed under ${n}, ${group.shelf}`}
        >
          {n}
        </Link>

        <div className="min-w-0 flex-1">
          <p className="eyebrow mb-1.5">
            The {label} by its numbers · {group.shelf}
          </p>

          <div
            className="num-working"
            dangerouslySetInnerHTML={{ __html: stripWrapper(reading.arithmetic) }}
          />

          {written && (
            <p className="text-sm leading-relaxed text-ink-2 dark:text-parchment/70">
              <LangText text={written} />
            </p>
          )}

          <Link
            href={`/number/${n}`}
            className="inline-block eyebrow mt-3 text-gold hover:text-seal dark:hover:text-gold-pale transition-colors"
          >
            {group.shelf} — {group.tagline} →
          </Link>
        </div>
      </div>
    </section>
  );
}

// The composer returns the working already wrapped in its own div; this reuses
// the cells inside a wrapper that carries the section's own layout classes.
function stripWrapper(html: string): string {
  return html.replace(/^<div[^>]*>/, '').replace(/<\/div>$/, '');
}
