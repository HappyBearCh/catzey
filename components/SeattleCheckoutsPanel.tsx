import Link from 'next/link';
import { getSeattleCheckouts, SEATTLE_RETRIEVED } from '@/lib/collections';

const compact = (n: number) =>
  n >= 10000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '')}K` : n.toLocaleString('en-US');

/**
 * How often a series' books were borrowed from the Seattle Public Library:
 * a stat tile — the total, and a column per year with the busiest year
 * picked out. Renders nothing for series without enough checkouts.
 */
export function SeattleCheckoutsPanel({ slug, className = '' }: { slug: string; className?: string }) {
  const data = getSeattleCheckouts(slug);
  if (!data) return null;
  const entries = Object.entries(data.years).map(([y, n]) => ({ year: Number(y), n }));
  const first = entries[0].year;
  const last = Number(SEATTLE_RETRIEVED.slice(0, 4));
  // Every year from the first checkout to the snapshot, empty ones included.
  const years = Array.from({ length: last - first + 1 }, (_, i) => {
    const year = first + i;
    return { year, n: data.years[String(year)] ?? 0 };
  });
  const peak = years.reduce((a, b) => (b.n > a.n ? b : a));
  const max = peak.n;

  // Columns: at most 8px wide, 2px gap, 4px rounded tops.
  const W = 8;
  const GAP = 2;
  const H = 48;
  const width = years.length * (W + GAP) - GAP;

  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby={`seattle-${slug}`}>
      <h2 id={`seattle-${slug}`} className="eyebrow mb-3">
        Borrowed from the Seattle Public Library
      </h2>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <div>
          <span className="block text-3xl font-semibold text-ink dark:text-parchment tabular-nums">
            {compact(data.total)}
          </span>
          <span className="block text-xs text-ink-muted dark:text-parchment/60">
            checkouts of its books and e-books, {first}–{last}
          </span>
        </div>
        <figure className="m-0">
          <svg
            width={width}
            height={H}
            viewBox={`0 0 ${width} ${H}`}
            role="img"
            aria-label={`Checkouts per year, ${first} to ${last}; most in ${peak.year}, ${peak.n.toLocaleString('en-US')}.`}
            className="block overflow-visible"
          >
            {years.map((y, i) => {
              const h = y.n === 0 ? 0 : Math.max(2, (y.n / max) * H);
              const x = i * (W + GAP);
              const r = Math.min(4, h / 2, W / 2);
              const isPeak = y.year === peak.year;
              return (
                <g key={y.year}>
                  {/* Hit target: the full column height, wider than the mark. */}
                  <rect x={x - GAP / 2} y={0} width={W + GAP} height={H} fill="transparent">
                    <title>{`${y.year}: ${y.n.toLocaleString('en-US')} checkouts${y.year === last ? ' (year to date)' : ''}`}</title>
                  </rect>
                  {h > 0 && (
                    <path
                      d={`M${x},${H} V${H - h + r} Q${x},${H - h} ${x + r},${H - h} H${x + W - r} Q${x + W},${H - h} ${x + W},${H - h + r} V${H} Z`}
                      className={isPeak ? 'fill-gold' : 'fill-ink/25 dark:fill-parchment/30'}
                      pointerEvents="none"
                    />
                  )}
                </g>
              );
            })}
          </svg>
          <figcaption className="mt-1 text-xs text-ink-muted dark:text-parchment/60">
            Most in <span className="text-ink dark:text-parchment/90 font-semibold">{peak.year}</span>:{' '}
            {peak.n.toLocaleString('en-US')}
          </figcaption>
        </figure>
      </div>
      <table className="sr-only">
        <caption>Checkouts per year</caption>
        <thead>
          <tr>
            <th scope="col">Year</th>
            <th scope="col">Checkouts</th>
          </tr>
        </thead>
        <tbody>
          {years.map((y) => (
            <tr key={y.year}>
              <td>{y.year}</td>
              <td>{y.n}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        From the City of Seattle&rsquo;s open data. Counted: books and e-books whose title names the
        series and whose creator is one of its creators; {last} is the year to date.{' '}
        <Link href="/open-data#seattle-checkouts" className="underline decoration-dotted hover:text-gold">
          How this was counted
        </Link>
      </p>
    </section>
  );
}
