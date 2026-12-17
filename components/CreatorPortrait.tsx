import type { Portrait } from '@/lib/portraits';

/**
 * A creator's portrait from Wikimedia Commons, loaded from Commons' own
 * thumbnail service, with the author and licence the licence requires.
 */
// Portrait photos share one 3:4 frame, cropped from near the top where the face
// is; a landscape photo, often a group, keeps its own shape so no one is cut.
export function CreatorPortrait({ portrait, name, className = '' }: { portrait: Portrait; name: string; className?: string }) {
  return (
    <figure className={`shrink-0 w-24 sm:w-36 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- served and scaled by Wikimedia Commons */}
      <img
        src={portrait.thumb}
        alt={`Photograph of ${name}`}
        width={portrait.width}
        height={portrait.height}
        decoding="async"
        className={`w-full h-auto ${portrait.width > portrait.height ? '' : 'aspect-[3/4] object-cover object-[50%_20%] '}border-2 border-[rgb(var(--ink-line))] rounded-sm bg-paper-2 dark:bg-ground-2`}
      />
      <figcaption className="mt-1.5 text-[0.7rem] leading-snug text-ink-muted dark:text-parchment/55">
        <a href={portrait.page} rel="noopener" className="hover:text-gold">
          Photo: {portrait.artist}
        </a>
        {', '}
        {portrait.licenseUrl ? (
          <a href={portrait.licenseUrl} rel="noopener license" className="hover:text-gold">
            {portrait.license}
          </a>
        ) : (
          portrait.license
        )}
      </figcaption>
    </figure>
  );
}
