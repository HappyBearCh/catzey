import type { Metadata } from 'next';
import Link from 'next/link';
import { getSetsByCount, getAllNumberedSets } from '@/lib/numbered-sets';
import { getGroup } from '@/lib/number-groups';
import { Breadcrumbs, crumbsFromLd } from '@/components/Breadcrumbs';

export const revalidate = false; // the edition is baked in at build time

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://catzye.com';

export const metadata: Metadata = {
  title: 'Numbered Sets: The Numerology Manga Practises on Itself',
  description:
    'The Four Emperors, the Twelve Kizuki, the Gotei 13, the Eight Inner Gates: who is in the numbered sets of manga, how the stories use them, and why there are that many.',
  alternates: { canonical: `${BASE}/sets` },
  openGraph: {
    siteName: 'Catzye',
    locale: 'en_US',
    type: 'website',
    title: 'Numbered Sets | Catzye',
    description: 'The numbered hierarchies manga invented for itself, and what each number is doing.',
    url: `${BASE}/sets`,
    images: [{ url: `/og?title=${encodeURIComponent('Numbered Sets')}`, width: 1200, height: 630 }],
  },
};

export default function SetsIndexPage() {
  const grouped = getSetsByCount();
  const total = getAllNumberedSets().length;

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE },
      { '@type': 'ListItem', position: 2, name: 'Numbered Sets', item: `${BASE}/sets` },
    ],
  };

  const listLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Numbered sets in manga',
    numberOfItems: total,
    itemListElement: getAllNumberedSets().map((s, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: s.name,
      url: `${BASE}/sets/${s.slug}`,
    })),
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listLd) }} />

      <Breadcrumbs items={crumbsFromLd(breadcrumbLd)} className="mb-5" />

      <header className="text-center max-w-2xl mx-auto mb-14">
        <p className="eyebrow mb-6">The numerology manga practises on itself</p>
        <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-wide text-ink dark:text-parchment">
          Numbered
          <span className="italic text-gold"> sets</span>
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-ink-2 dark:text-parchment/75">
          Four Emperors. Nine Tailed Beasts. Twelve Kizuki, split into an Upper Six and a Lower
          Six. Thirteen numbered squads. Manga is full of groups with a number in their name, and
          readers remember the number long after they have forgotten half the members.
        </p>
        <div className="rule-ornament max-w-sm mx-auto mt-10">
          <span className="text-gold text-sm" aria-hidden="true">✦</span>
        </div>
      </header>

      <section className="max-w-reading mx-auto ref-prose mb-14">
        <p>
          The habit is a practical one. A battle manga has to show who is stronger than whom, in
          black and white, without stopping the fight to explain. Give the enemies numbers and the
          reader can work it out. It is also a way to promise more: if there are twelve of them and
          we have met three, there is plenty still to come.
        </p>
        <p>
          Each entry says who or what is in the set, how the story uses it and, where it is known,
          why there are that many. Some of the numbers are borrowed from Buddhism, astrology or
          the Bible. Please note that the entries discuss how the stories turn out.
        </p>
        <p>
          <strong>These are the only texts on Catzye filed by a number nobody imposed.</strong>{' '}
          Everything else here is shelved by reducing its title, which the{' '}
          <Link href="/numbers">filing system</Link> is candid about being an imposition. A set is
          shelved by its own count, because its author already chose one.
        </p>
      </section>

      {grouped.map(({ count, value, sets }) => {
        const group = getGroup(value);
        return (
          <section key={count} className="mb-12">
            <div className="flex items-center gap-4 mb-5 pb-2 border-b border-line">
              <span className="sigil sigil-md shrink-0" aria-hidden="true">
                {count}
              </span>
              <h2 className="chapter-title text-2xl shrink-0 whitespace-nowrap">
                <span>Sets of {count}</span>
              </h2>
              <span className="flex-1" />
              <Link href={`/number/${value}`} className="eyebrow text-right hover:text-gold transition-colors">
                {count === value ? 'shelved at' : `reduces to ${value} ·`} {group.shelf}
              </Link>
            </div>

            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sets.map((set) => (
                <li key={set.slug}>
                  <Link
                    href={`/sets/${set.slug}`}
                    className="group block panel tone-fill p-4 h-full hover:bg-paper-2 dark:hover:bg-ground-2 transition-colors"
                  >
                    <span className="flex items-baseline gap-2 flex-wrap">
                      <span className="font-display text-lg font-bold text-ink dark:text-parchment group-hover:text-seal transition-colors">
                        {set.name}
                      </span>
                      {set.nativeName && (
                        <span lang="ja" className="text-sm text-ink-muted dark:text-parchment/55">
                          {set.nativeName}
                        </span>
                      )}
                    </span>
                    {set.work && (
                      <span className="block eyebrow mt-1 text-ink-muted dark:text-parchment/55">
                        {set.work} · {set.form}
                      </span>
                    )}
                    {!set.work && (
                      <span className="block eyebrow mt-1 text-ink-muted dark:text-parchment/55">
                        the medium at large · {set.form}
                      </span>
                    )}
                    <span className="block text-sm leading-relaxed text-ink-2 dark:text-parchment/65 mt-1.5">
                      {set.shortDef}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <p className="text-sm text-ink-muted dark:text-parchment/55 mt-10 max-w-2xl mx-auto text-center leading-relaxed">
        {total} sets so far. Nothing here was included to fill a shelf. Several numbers have no
        entry at all, because manga did not happen to use them.
      </p>
    </div>
  );
}
