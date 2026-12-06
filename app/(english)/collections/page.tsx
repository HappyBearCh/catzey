import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import {
  COLLECTION_GROUPS,
  getAllObjects,
  getObjectsInGroup,
  imageUrl,
  objectShelf,
  COLLECTION_RETRIEVED,
} from '@/lib/collections';
import { GROUP_NUMBERS, getGroup } from '@/lib/number-groups';
import { documentTitle } from '@/lib/seo';

export const revalidate = false; // the snapshot is baked in at build time

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://catzye.com';
const TITLE = 'Before Manga: Hokusai and Ukiyo-e in the Smithsonian';
const DESCRIPTION =
  'Over 350 open-access Edo-period paintings and woodblock prints from the Smithsonian’s Freer Gallery of Art and Cooper Hewitt — Hokusai, the picture-book makers, Itchō — read alongside the history of manga.';

export const metadata: Metadata = {
  title: documentTitle(TITLE),
  description: DESCRIPTION,
  alternates: { canonical: `${BASE}/collections` },
  openGraph: {
    siteName: 'Catzye',
    locale: 'en_US',
    type: 'website',
    title: TITLE,
    description: DESCRIPTION,
    url: `${BASE}/collections`,
    images: [{ url: `/og?title=${encodeURIComponent('Before Manga')}`, width: 1200, height: 630 }],
  },
};

export default function CollectionsPage() {
  const all = getAllObjects();
  const labelled = all.filter((o) => o.label).length;
  const prints = all.filter((o) => o.museum === 'cooper-hewitt').length;
  const byShelf = GROUP_NUMBERS.map((n) => ({ n, count: all.filter((o) => objectShelf(o).value === n).length })).filter(
    (s) => s.count > 0,
  );

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: TITLE,
    description: DESCRIPTION,
    url: `${BASE}/collections`,
    isBasedOn: {
      '@type': 'Dataset',
      name: 'Smithsonian Open Access',
      url: 'https://www.si.edu/openaccess',
      license: 'https://creativecommons.org/publicdomain/zero/1.0/',
      creator: { '@type': 'Organization', name: 'Smithsonian Institution' },
    },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: COLLECTION_GROUPS.map((g, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: g.title,
        url: `${BASE}/collections/${g.slug}`,
      })),
    },
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Breadcrumbs
        items={[
          { name: 'Home', href: '/' },
          { name: 'Collections', href: '/collections' },
        ]}
        className="mb-5"
      />

      <header className="text-center max-w-2xl mx-auto mb-12">
        <p className="eyebrow mb-6">From the U.S. national collections</p>
        <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-wide text-ink dark:text-parchment">
          Before <span className="italic text-gold">manga</span>
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-ink-2 dark:text-parchment/75">
          {all.length} Edo-period paintings and prints from two Smithsonian museums, published as
          open access — and read here alongside the history of the medium they are so often said
          to have started.
        </p>
      </header>

      <section className="max-w-reading mx-auto ref-prose mb-14">
        <p>
          Every history of manga mentions Hokusai, and most mention the picture scrolls and the
          comic books of Edo. Our own{' '}
          <Link href="/learn/a-short-history-of-manga">short history</Link> is wary of that story:
          the pictures are real and the word <em>manga</em> really does appear in 1814, but the
          line from them to postwar comics was drawn afterwards. What the story rarely does is
          show you the pictures. This section does.
        </p>
        <p>
          Most of the pictures are paintings in the Freer Gallery of Art, part of the
          Smithsonian&rsquo;s National Museum of Asian Art. Charles Lang Freer gave it one of the
          great collections of Japanese painting outside Japan, Hokusai above all. The rest —{' '}
          {prints} of them — are woodblock prints at Cooper Hewitt, the Smithsonian&rsquo;s design
          museum in New York: actor prints, beauties, Hokusai&rsquo;s landscapes. A painting was
          made once; a print was made to be sold by the hundred, which is the part of the story
          manga actually inherits. The Smithsonian has released the images and records of both
          into the public domain. Everything on these pages — titles, dates, media and the museum&rsquo;s
          own labels and descriptions — is the museums&rsquo;, copied as published. The selection, the grouping and
          the notes on why each painter matters to a manga reader are ours.
        </p>
        <p>
          <strong>How the pictures are shelved.</strong> Like every text on Catzye, each picture
          sits on a <Link href="/numbers">numbered shelf</Link>. A picture the museum dates to a
          single year is shelved by that year, because a figure the work carries in its own right
          outranks its English title. Undated pictures — most of them — are shelved by the
          letters of their title, which is the museum&rsquo;s description rather than the
          artist&rsquo;s.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
        {COLLECTION_GROUPS.map((g) => {
          const objs = getObjectsInGroup(g.slug);
          return (
            <Link
              key={g.slug}
              href={`/collections/${g.slug}`}
              className="group manga-panel p-4 flex flex-col hover:bg-primary/5 transition-colors"
            >
              <span className="grid grid-cols-3 gap-2 mb-4" aria-hidden="true">
                {objs.slice(0, 3).map((o) => (
                  // eslint-disable-next-line @next/next/no-img-element -- scaled by the Smithsonian's image service
                  <img
                    key={o.id}
                    src={imageUrl(o, 300)}
                    alt=""
                    width={300}
                    height={300}
                    loading="lazy"
                    decoding="async"
                    className="w-full aspect-square object-cover bg-paper-2 dark:bg-ground-2 border border-line"
                  />
                ))}
              </span>
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-display text-xl font-semibold text-ink dark:text-parchment group-hover:text-primary transition-colors">
                  {g.title}
                </span>
                <span className="eyebrow shrink-0">{objs.length}</span>
              </span>
              <span className="block text-sm leading-relaxed text-ink-2 dark:text-parchment/70 mt-2">{g.summary}</span>
            </Link>
          );
        })}
      </div>

      <Link
        href="/collections/books"
        className="group block max-w-reading mx-auto mb-14 manga-panel p-5 hover:bg-primary/5 transition-colors"
      >
        <span className="eyebrow block mb-2">From the Smithsonian Libraries</span>
        <span className="font-display text-xl font-semibold text-ink dark:text-parchment group-hover:text-primary transition-colors">
          Manga on the shelves
        </span>
        <span className="block text-sm leading-relaxed text-ink-2 dark:text-parchment/70 mt-2">
          The books, not the pictures: Edo-period picture books printed under the title{' '}
          <em>manga</em> — Hokusai&rsquo;s, and the imitations it set off — and the histories of
          the medium written since.
        </span>
      </Link>

      <section className="max-w-reading mx-auto mb-12" aria-labelledby="by-shelf">
        <h2 id="by-shelf" className="chapter-title text-lg mb-4">
          <span>On the shelves</span>
        </h2>
        <ul className="flex flex-wrap gap-2">
          {byShelf.map(({ n, count }) => (
            <li key={n}>
              <Link href={`/number/${n}`} className="chip inline-flex items-center gap-2 pl-1 pr-3.5 py-1 text-sm text-ink-2 dark:text-parchment/80">
                <span className="sigil sigil-sm" aria-hidden="true">{n}</span>
                {getGroup(n).shelf} · {count}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-sm text-ink-muted dark:text-parchment/55 max-w-2xl mx-auto text-center leading-relaxed">
        Source: Smithsonian Open Access — Freer Gallery of Art (National Museum of Asian Art) and
        Cooper Hewitt, Smithsonian Design Museum (CC0). {labelled} of the {all.length} pictures
        carry a published museum label or description. Snapshot taken {COLLECTION_RETRIEVED};{' '}
        <Link href="/open-data" className="underline decoration-dotted hover:text-gold">
          how this data is used
        </Link>
        .
      </p>
    </div>
  );
}
