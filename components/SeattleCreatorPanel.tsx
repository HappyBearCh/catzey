import Link from 'next/link';
import { getSeattleCheckouts, SEATTLE_RETRIEVED } from '@/lib/collections';

/**
 * A creator's series ranked by Seattle Public Library checkouts: one thin bar
 * per series, the count written beside it. The same counts as each series
 * page shows, side by side. Renders nothing unless two or more of the
 * creator's series have counts.
 */
export function SeattleCreatorPanel({
  slug,
  works,
  className = '',
}: {
  slug: string;
  works: { slug: string; title: string }[];
  className?: string;
}) {
  const rows = works
    .map((w) => ({ ...w, data: getSeattleCheckouts(w.slug) }))
    .filter((r): r is typeof r & { data: NonNullable<typeof r.data> } => r.data !== null)
    .sort((a, b) => b.data.total - a.data.total);
  if (rows.length < 2) return null;
  const max = rows[0].data.total;
  const first = Math.min(...rows.map((r) => Math.min(...Object.keys(r.data.years).map(Number))));
  const last = SEATTLE_RETRIEVED.slice(0, 4);
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby={`seattle-creator-${slug}`}>
      <h2 id={`seattle-creator-${slug}`} className="eyebrow mb-3">
        Borrowed from the Seattle Public Library
      </h2>
      <ul className="space-y-2 text-sm">
        {rows.map((r) => (
          <li key={r.slug} title={`${r.title}: ${r.data.total.toLocaleString('en-US')} checkouts`}>
            <div className="flex items-baseline justify-between gap-3">
              <Link href={`/wiki/series/${r.slug}`} className="text-ink dark:text-parchment/90 hover:text-gold">
                {r.title}
              </Link>
              <span className="text-xs tabular-nums text-ink-2 dark:text-parchment/75">
                {r.data.total.toLocaleString('en-US')}
              </span>
            </div>
            <div className="mt-1 h-1 w-full" aria-hidden="true">
              <div
                className="h-1 rounded-r bg-ink/25 dark:bg-parchment/30"
                style={{ width: `${Math.max(1, (r.data.total / max) * 100)}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        Checkouts of each series&rsquo; books and e-books, {first}–{last} ({last} to date), from the City
        of Seattle&rsquo;s open data — the same counts each series page shows.{' '}
        <Link href="/open-data#seattle-checkouts" className="underline decoration-dotted hover:text-gold">
          How this was counted
        </Link>
      </p>
    </section>
  );
}
