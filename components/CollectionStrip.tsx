import Link from 'next/link';
import { groupsRelatedTo, sampleObjects, imageUrl, getObjectsInGroup, type CollectionGroup } from '@/lib/collections';

/**
 * "In the U.S. national collections": the Smithsonian pictures a page's
 * subject points to, shown as a strip that leads to the full group. Renders
 * nothing when no group names the page, so it can sit on every template.
 */
export function CollectionStrip({
  kind,
  slug,
  className = '',
}: {
  kind: keyof CollectionGroup['related'];
  slug: string;
  className?: string;
}) {
  const groups = groupsRelatedTo(kind, slug).slice(0, 2);
  if (groups.length === 0) return null;

  return (
    <section className={`${className}`} aria-labelledby={`collections-${slug}`}>
      <h2 id={`collections-${slug}`} className="chapter-title text-lg mb-2">
        <span>In the U.S. national collections</span>
      </h2>
      <p className="text-sm text-ink-muted dark:text-parchment/60 mb-5">
        Open-access paintings and prints from the Smithsonian&rsquo;s Freer Gallery of Art and
        Cooper Hewitt.
      </p>
      <div className="space-y-6">
        {groups.map((g) => (
          <Link key={g.slug} href={`/collections/${g.slug}`} className="group block manga-panel p-4 hover:bg-primary/5 transition-colors">
            <span className="flex items-baseline justify-between gap-3 mb-3">
              <span className="font-display text-lg font-semibold text-ink dark:text-parchment group-hover:text-primary transition-colors">
                {g.title} →
              </span>
              <span className="eyebrow shrink-0">{getObjectsInGroup(g.slug).length} pictures</span>
            </span>
            <span className="grid grid-cols-4 gap-2" aria-hidden="true">
              {sampleObjects(g.slug, 4).map((o) => (
                // eslint-disable-next-line @next/next/no-img-element -- scaled by the Smithsonian's image service
                <img
                  key={o.id}
                  src={imageUrl(o, 240)}
                  alt=""
                  width={240}
                  height={240}
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-square object-cover bg-paper-2 dark:bg-ground-2 border border-line"
                />
              ))}
            </span>
            <span className="block text-sm leading-relaxed text-ink-2 dark:text-parchment/70 mt-3">{g.summary}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
