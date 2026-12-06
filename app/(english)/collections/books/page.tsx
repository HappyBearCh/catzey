import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ShelfBadge } from '@/components/ShelfBadge';
import { getLibraryBooks, LIBRARY_RETRIEVED, type LibraryBook } from '@/lib/collections';
import { getCreator } from '@/lib/education';
import { documentTitle } from '@/lib/seo';

export const revalidate = false;

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://catzye.com';
const TITLE = 'Manga on the Shelves of the Smithsonian Libraries';
const DESCRIPTION =
  'Edo-period picture books printed under the title “manga” — Hokusai, Hokkei, Kōrin, Kyōsai — and the histories and exhibition catalogues of the medium held by the Smithsonian Libraries.';

export const metadata: Metadata = {
  title: documentTitle(TITLE),
  description: DESCRIPTION,
  alternates: { canonical: `${BASE}/collections/books` },
  openGraph: {
    siteName: 'Catzye',
    locale: 'en_US',
    type: 'website',
    title: TITLE,
    description: DESCRIPTION,
    url: `${BASE}/collections/books`,
    images: [{ url: `/og?title=${encodeURIComponent('Manga in the Smithsonian Libraries')}`, width: 1200, height: 630 }],
  },
};

function CreatorLinks({ book }: { book: LibraryBook }) {
  const creators = book.creators.map((s) => getCreator(s)).filter((c) => c !== null);
  if (creators.length === 0) return null;
  return (
    <span className="block mt-1 text-xs text-ink-muted dark:text-parchment/55">
      On Catzye:{' '}
      {creators.map((c, i) => (
        <span key={c.slug}>
          {i > 0 && ', '}
          <Link href={`/wiki/creator/${c.slug}`} className="underline decoration-dotted hover:text-gold">
            {c.name}
          </Link>
        </span>
      ))}
    </span>
  );
}

function RecordLink({ book }: { book: LibraryBook }) {
  return (
    <a href={book.link} rel="noopener" className="whitespace-nowrap text-xs underline decoration-dotted hover:text-gold">
      Catalogue record ↗
    </a>
  );
}

export default function LibraryBooksPage() {
  const printed = getLibraryBooks('printed');
  const studies = getLibraryBooks('study')
    .slice()
    .sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''));

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: TITLE,
    description: DESCRIPTION,
    url: `${BASE}/collections/books`,
    isBasedOn: {
      '@type': 'Dataset',
      name: 'Smithsonian Open Access — Smithsonian Libraries and Archives',
      url: 'https://www.si.edu/openaccess',
      license: 'https://creativecommons.org/publicdomain/zero/1.0/',
      creator: { '@type': 'Organization', name: 'Smithsonian Institution' },
    },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: [...printed, ...studies].map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: { '@type': 'Book', name: b.title, url: b.link },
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
          { name: 'Books', href: '/collections/books' },
        ]}
        className="mb-5"
      />

      <header className="text-center max-w-2xl mx-auto mb-12">
        <p className="eyebrow mb-6">From the Smithsonian Libraries</p>
        <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-wide text-ink dark:text-parchment">
          Manga on the <span className="italic text-gold">shelves</span>
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-ink-2 dark:text-parchment/75">
          {printed.length} picture books printed under the title <em>manga</em> before there were
          comics to call by that name, and {studies.length} of the books that later explained the
          word — all held by the Smithsonian&rsquo;s libraries in Washington.
        </p>
      </header>

      <section className="max-w-reading mx-auto ref-prose mb-12">
        <p>
          The <Link href="/collections">pictures in this section</Link> come from the
          Smithsonian&rsquo;s museums. Its libraries hold something the museums do not: the books
          themselves. When Hokusai&rsquo;s sketchbooks appeared from 1814 as <em>Hokusai manga</em>,
          the title was soon copied. Pupils, rivals and publishers issued their own
          &ldquo;manga&rdquo; — collections of loose, quick drawings with no story to connect
          them. The Smithsonian Libraries own several, bound in the Japanese way on folded double
          leaves, and have scanned most of them; those catalogue records link to the scans.
        </p>
        <p>
          <em>Kōrin manga</em> is the oddest of them: a book of designs after Ogata Kōrin, who had
          been dead a century when it was printed. It shows what the word was selling — not a
          kind of story, but a name and a manner, put between covers.
        </p>
        <p>
          <strong>How they are shelved.</strong> Each title here is filed the way every title on
          Catzye is, by its letters; the badge beside it is the shelf it reaches.
        </p>
      </section>

      <section className="max-w-reading mx-auto mb-14" aria-labelledby="printed">
        <h2 id="printed" className="chapter-title text-lg mb-5">
          <span>Printed under the title manga</span>
        </h2>
        <ul className="border-2 border-[rgb(var(--ink-line))] rounded-sm divide-y divide-site-border">
          {printed.map((b) => (
            <li key={b.id} className="p-4 flex flex-wrap items-start justify-between gap-3">
              <span className="min-w-0">
                <span className="block font-display font-semibold text-ink dark:text-parchment">
                  <em>{b.title}</em>
                </span>
                <span className="block text-sm text-ink-2 dark:text-parchment/75">
                  {b.by}
                  {b.date ? ` · ${b.date}` : ' · undated'}
                </span>
                <RecordLink book={b} />
              </span>
              <ShelfBadge title={b.title} className="shrink-0" />
            </li>
          ))}
        </ul>
      </section>

      <section className="max-w-reading mx-auto mb-12" aria-labelledby="studies">
        <h2 id="studies" className="chapter-title text-lg mb-3">
          <span>The books about them</span>
        </h2>
        <p className="text-sm text-ink-2 dark:text-parchment/75 mb-5 leading-relaxed">
          Histories, exhibition catalogues and studies, oldest first. Where a record names one of
          the creators this reference covers — as author, or as the subject — it links to them.
          For how we tell the history ourselves, see{' '}
          <Link href="/learn/a-short-history-of-manga" className="underline decoration-dotted hover:text-gold">
            a short history of manga
          </Link>
          .
        </p>
        <ul className="divide-y divide-site-border border-y border-site-border">
          {studies.map((b) => (
            <li key={b.id} className="py-3 grid grid-cols-[3.5rem_1fr] gap-3">
              <span className="text-sm tabular-nums text-ink-muted dark:text-parchment/55">{b.date ?? '—'}</span>
              <span className="min-w-0">
                <span className="block text-ink dark:text-parchment/90">
                  <em>{b.title}</em>
                  {b.by && <span className="text-ink-2 dark:text-parchment/70"> — {b.by}</span>}
                </span>
                <CreatorLinks book={b} />
                <RecordLink book={b} />
              </span>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-sm text-ink-muted dark:text-parchment/55 max-w-2xl mx-auto text-center leading-relaxed">
        Source: Smithsonian Open Access — Smithsonian Libraries and Archives catalogue records
        (CC0). The selection is ours, picked by hand from every record that mentions manga; titles
        are given in English or romanized as the records print them. Snapshot taken{' '}
        {LIBRARY_RETRIEVED};{' '}
        <Link href="/open-data" className="underline decoration-dotted hover:text-gold">
          how this data is used
        </Link>
        .
      </p>
    </div>
  );
}
