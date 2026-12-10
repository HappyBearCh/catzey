import Link from 'next/link';
import { getHearingsFor } from '@/lib/collections';

const day = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/**
 * Passages in printed congressional hearings that name a series: our account,
 * the transcript's words, and the hearing. Renders nothing when there are none.
 */
export function HearingsPanel({ slug, className = '' }: { slug: string; className?: string }) {
  const hearings = getHearingsFor(slug);
  if (hearings.length === 0) return null;
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby={`hearings-${slug}`}>
      <h2 id={`hearings-${slug}`} className="eyebrow mb-3">
        In a congressional hearing
      </h2>
      <ul className="space-y-4 text-sm">
        {hearings.map((h) => (
          <li key={h.pkg}>
            <span className="block text-ink dark:text-parchment/90">{h.summary}</span>
            {h.quotes.map((q) => (
              <span key={q} className="block mt-1 text-xs text-ink-2 dark:text-parchment/75">
                &ldquo;{q}&rdquo;
              </span>
            ))}
            <span className="block mt-1 text-xs text-ink-muted dark:text-parchment/60">
              <em>{h.title}</em>, {h.committee}, {day(h.date)}, {h.serial} ·{' '}
              <a href={h.url} rel="noopener" className="underline decoration-dotted hover:text-gold">
                GovInfo ↗
              </a>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        From the printed transcript, as published by the Government Publishing Office. The account
        is ours; the quotations are the transcript&rsquo;s.{' '}
        <Link href="/open-data#congressional-hearings" className="underline decoration-dotted hover:text-gold">
          How this was found
        </Link>
      </p>
    </section>
  );
}
