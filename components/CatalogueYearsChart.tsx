'use client';

import { useState } from 'react';

export interface ChartYear {
  year: number;
  loc: number;
  other: number;
  /** Display names of the creators first catalogued that year. */
  names: string[];
}

// Two series, validated with the dataviz palette checker against the paper
// (#f7f4ee) and ink (#14110f) grounds: every check passes in both modes.
const LOC = 'fill-[#d0342c] dark:fill-[#ec6a5f]';
const OTHER = 'fill-[#2a6fb0] dark:fill-[#5f9ee0]';
const LOC_BG = 'bg-[#d0342c] dark:bg-[#ec6a5f]';
const OTHER_BG = 'bg-[#2a6fb0] dark:bg-[#5f9ee0]';

const BAR = 10;
const STEP = 14;
const H = 160;
const LEFT = 26;
const BOTTOM = 22;
const TOP = 8;
const GAP = 2;

/** A bar segment whose top corners are rounded (the data end), square at the base. */
function topRounded(x: number, y: number, w: number, h: number, r: number): string {
  const rr = Math.min(r, h, w / 2);
  return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
}

/**
 * Creators by the year the Library of Congress file first got a record for
 * them, stacked by who made it. One axis, recessive grid, hover per year,
 * legend above, and the same figures as a table below.
 */
export function CatalogueYearsChart({ years }: { years: ChartYear[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...years.map((y) => y.loc + y.other));
  const ceiling = Math.ceil(max / 5) * 5;
  const scale = (v: number) => (v / ceiling) * H;
  const width = LEFT + years.length * STEP + 4;
  const ticks = Array.from({ length: ceiling / 5 + 1 }, (_, i) => i * 5);
  const active = hover === null ? null : years[hover];

  return (
    <figure className="manga-panel p-4 sm:p-5">
      <figcaption className="mb-3">
        <span className="block font-display font-semibold text-ink dark:text-parchment">
          Creators first catalogued, by year
        </span>
        <span className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-2 dark:text-parchment/75">
          <span className="inline-flex items-center gap-1.5">
            <span className={`inline-block w-3 h-3 rounded-sm ${LOC_BG}`} aria-hidden="true" />
            Record made by the Library of Congress
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className={`inline-block w-3 h-3 rounded-sm ${OTHER_BG}`} aria-hidden="true" />
            By another library or a vendor
          </span>
        </span>
      </figcaption>

      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${H + TOP + BOTTOM}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="Bar chart of creators first catalogued per year; the same figures are in the table below."
          onMouseLeave={() => setHover(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={LEFT}
                x2={width}
                y1={TOP + H - scale(t)}
                y2={TOP + H - scale(t)}
                className="stroke-line"
                strokeWidth={t === 0 ? 1 : 0.5}
              />
              <text x={LEFT - 5} y={TOP + H - scale(t) + 3} textAnchor="end" className="fill-gray-500 text-[8px]">
                {t}
              </text>
            </g>
          ))}
          {years.map((y, i) => {
            const x = LEFT + i * STEP + (STEP - BAR) / 2;
            const loc = scale(y.loc);
            const other = scale(y.other);
            const base = TOP + H;
            const dim = hover !== null && hover !== i ? 'opacity-40' : '';
            return (
              <g key={y.year} className={`transition-opacity ${dim}`}>
                {y.loc > 0 && (
                  <path
                    d={y.other > 0 ? `M${x},${base}V${base - loc}H${x + BAR}V${base}Z` : topRounded(x, base - loc, BAR, loc, 4)}
                    className={LOC}
                  />
                )}
                {y.other > 0 && (
                  <path
                    d={topRounded(x, base - loc - other - (y.loc > 0 ? GAP : 0), BAR, other, 4)}
                    className={OTHER}
                  />
                )}
                {(y.year % 5 === 0) && (
                  <text x={x + BAR / 2} y={base + 13} textAnchor="middle" className="fill-gray-500 text-[8px]">
                    {y.year}
                  </text>
                )}
                {/* Hit target: the whole column, wider than the bar. */}
                <rect
                  x={LEFT + i * STEP}
                  y={TOP}
                  width={STEP}
                  height={H}
                  fill="transparent"
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  tabIndex={y.loc + y.other > 0 ? 0 : -1}
                  aria-label={`${y.year}: ${y.loc + y.other} creators`}
                />
              </g>
            );
          })}
        </svg>

        {active && (
          <div
            className="pointer-events-none absolute top-0 z-10 max-w-[16rem] rounded-sm border border-line bg-paper dark:bg-ground-2 p-2.5 text-xs shadow-md"
            style={{
              left: `${((LEFT + hover! * STEP) / width) * 100}%`,
              transform: hover! > years.length / 2 ? 'translateX(calc(-100% - 8px))' : 'translateX(18px)',
            }}
          >
            <p className="font-semibold text-ink dark:text-parchment">{active.year}</p>
            <p className="text-ink-2 dark:text-parchment/75">
              {active.loc} by the Library of Congress · {active.other} by others
            </p>
            {active.names.length > 0 && (
              <p className="mt-1 text-ink-muted dark:text-parchment/60 leading-snug">{active.names.join(', ')}</p>
            )}
          </div>
        )}
      </div>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer eyebrow py-1">The figures as a table</summary>
        <table className="mt-2 w-full text-left text-xs">
          <thead className="text-ink-muted dark:text-parchment/55">
            <tr>
              <th className="py-1 pr-3 font-normal">Year</th>
              <th className="py-1 pr-3 font-normal">Library of Congress</th>
              <th className="py-1 pr-3 font-normal">Others</th>
              <th className="py-1 font-normal">Creators</th>
            </tr>
          </thead>
          <tbody>
            {years
              .filter((y) => y.loc + y.other > 0)
              .map((y) => (
                <tr key={y.year} className="border-t border-line align-top">
                  <td className="py-1 pr-3 tabular-nums">{y.year}</td>
                  <td className="py-1 pr-3 tabular-nums">{y.loc}</td>
                  <td className="py-1 pr-3 tabular-nums">{y.other}</td>
                  <td className="py-1 text-ink-2 dark:text-parchment/75">{y.names.join(', ')}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
