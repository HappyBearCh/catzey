import Link from 'next/link';
import { getRestoredCopyrightsFor } from '@/lib/collections';

const day = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/**
 * Notices of intent to enforce a restored U.S. copyright, as the Copyright
 * Office listed them in the Federal Register: our one-line account, the
 * entries as printed, the filer and the citation. Renders nothing when a
 * series has none.
 */
export function RestoredCopyrightsPanel({ slug, className = '' }: { slug: string; className?: string }) {
  const notices = getRestoredCopyrightsFor(slug);
  if (notices.length === 0) return null;
  return (
    <section className={`manga-panel p-4 sm:p-5 ${className}`} aria-labelledby={`uraa-${slug}`}>
      <h2 id={`uraa-${slug}`} className="eyebrow mb-3">
        Restored copyright, in the Federal Register
      </h2>
      <ul className="space-y-4 text-sm">
        {notices.map((n) => (
          <li key={`${n.citation}-${n.entries[0]}`}>
            {n.summary && <span className="block text-ink dark:text-parchment/90">{n.summary}</span>}
            <span className="block mt-1 text-xs text-ink-2 dark:text-parchment/75">
              Listed: {n.entries.map((e) => `“${e}”`).join(', ')}
              {n.count > n.entries.length && <> and {n.count - n.entries.length} more</>}, under {n.filer}
            </span>
            <span className="block mt-1 text-xs text-ink-muted dark:text-parchment/60">
              Copyright Office, {n.list}, {day(n.date)} · {n.citation} ·{' '}
              <a href={n.url} rel="noopener" className="underline decoration-dotted hover:text-gold">
                GovInfo ↗
              </a>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-muted dark:text-parchment/55">
        In 1996 the Uruguay Round Agreements Act restored U.S. copyright in certain foreign works
        that had fallen into the public domain here. An owner who meant to enforce it against
        people already using a work filed a Notice of Intent to Enforce, and the Copyright Office
        published the notices in lists. The account is ours; the entries are the list&rsquo;s.{' '}
        <Link href="/open-data#restored-copyrights" className="underline decoration-dotted hover:text-gold">
          How this was found
        </Link>
      </p>
    </section>
  );
}
