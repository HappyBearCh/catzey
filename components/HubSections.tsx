import { withLinks } from '@/components/HubIntro';
import { getHubSections } from '@/lib/hub-sections';

/** The longer writing on a genre, topic or tag hub, above its lists. */
export function HubSections({
  kind,
  slug,
  className = '',
}: {
  kind: 'genre' | 'topic' | 'tag';
  slug: string;
  className?: string;
}) {
  const sections = getHubSections(kind, slug);
  if (sections.length === 0) return null;
  return (
    <div className={`max-w-3xl space-y-8 ${className}`}>
      {sections.map((s) => (
        <section key={s.heading}>
          <h2 className="mb-3 font-display text-2xl font-bold leading-snug text-ink dark:text-parchment">{s.heading}</h2>
          <div className="space-y-4">
            {s.paragraphs.map((p) => (
              <p key={p} className="leading-relaxed text-ink-2 dark:text-parchment/85">
                {withLinks(p)}
              </p>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
