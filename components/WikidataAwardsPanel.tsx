import Link from "next/link";
import {
  getAwardCreatorWinners,
  getAwardWinners,
  getWikidataAwards,
  getWikidataCreatorAwards,
  wikidataUrl,
} from "@/lib/collections";
import { getCreator, getWork } from "@/lib/education";

const note = (who: string) =>
  `Wikidata’s award records are partial, so this is what it holds with a cited source, not everything ${who} has won.`;

/**
 * The awards Wikidata records for a series or a creator, each with a cited
 * source. Renders nothing when there are none.
 */
export function WikidataAwardsPanel({
  slug,
  kind = "series",
  className = "",
}: {
  slug: string;
  kind?: "series" | "creator";
  className?: string;
}) {
  const data =
    kind === "creator"
      ? getWikidataCreatorAwards(slug)
      : getWikidataAwards(slug);
  if (!data || data.awards.length === 0) return null;
  return (
    <section
      className={`manga-panel p-4 sm:p-5 ${className}`}
      aria-labelledby={`awards-${slug}`}
    >
      <h2 id={`awards-${slug}`} className="eyebrow mb-3">
        Awards, as Wikidata records them
      </h2>
      <ul className="space-y-1.5 text-sm">
        {data.awards.map((a) => (
          <li
            key={`${a.qid}-${a.year ?? ""}`}
            className="text-ink dark:text-parchment/90"
          >
            {a.entry ? (
              <Link
                href={`/glossary/${a.entry}`}
                className="underline decoration-dotted hover:text-gold"
              >
                {a.label}
              </Link>
            ) : (
              a.label
            )}
            {a.year && (
              <span className="text-ink-muted dark:text-parchment/60">
                {" "}
                · {a.year}
              </span>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        {note(kind === "creator" ? "this creator" : "a series")}{" "}
        <a
          href={`${wikidataUrl(data.qid)}#P166`}
          rel="noopener"
          className="underline decoration-dotted hover:text-gold"
        >
          {data.qid} on Wikidata ↗
        </a>
      </p>
    </section>
  );
}

/**
 * On an award's glossary entry: the series here that Wikidata records as
 * winning it. Renders nothing when there are none.
 */
export function AwardWinnersPanel({
  entry,
  className = "",
}: {
  entry: string;
  className?: string;
}) {
  const winners = getAwardWinners(entry)
    .map((w) => ({ ...w, work: getWork(w.slug) }))
    .filter((w) => w.work);
  const people = getAwardCreatorWinners(entry)
    .map((w) => ({ ...w, creator: getCreator(w.slug) }))
    .filter((w) => w.creator);
  if (winners.length === 0 && people.length === 0) return null;
  return (
    <section
      className={`manga-panel p-4 sm:p-5 ${className}`}
      aria-labelledby={`winners-${entry}`}
    >
      <h2 id={`winners-${entry}`} className="eyebrow mb-3">
        Winners with pages here, per Wikidata
      </h2>
      {winners.length > 0 && people.length > 0 && (
        <h3 className="text-xs text-ink-muted dark:text-parchment/60 mb-1">
          Series
        </h3>
      )}
      {winners.length > 0 && (
        <ul className="space-y-1.5 text-sm">
          {winners.map((w) => (
            <li key={`${w.slug}-${w.year ?? ""}`}>
              <Link
                href={`/wiki/series/${w.slug}`}
                className="underline decoration-dotted hover:text-gold"
              >
                {w.work!.title}
              </Link>
              {w.year && (
                <span className="text-ink-muted dark:text-parchment/60">
                  {" "}
                  · {w.year}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      {people.length > 0 && (
        <>
          <h3 className="text-xs text-ink-muted dark:text-parchment/60 mt-3 mb-1">
            Creators
          </h3>
          <ul className="space-y-1.5 text-sm">
            {people.map((w) => (
              <li key={`${w.slug}-${w.year ?? ""}`}>
                <Link
                  href={`/wiki/creator/${w.slug}`}
                  className="underline decoration-dotted hover:text-gold"
                >
                  {w.creator!.name}
                </Link>
                {w.year && (
                  <span className="text-ink-muted dark:text-parchment/60">
                    {" "}
                    · {w.year}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        {note("a series or creator")}{" "}
        <Link
          href="/open-data#wikidata-awards"
          className="underline decoration-dotted hover:text-gold"
        >
          How these were matched
        </Link>
      </p>
    </section>
  );
}
