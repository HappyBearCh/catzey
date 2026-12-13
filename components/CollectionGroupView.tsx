import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CollectionObjectCard } from '@/components/CollectionObjectCard';
import { NehGrantsPanel } from '@/components/NehGrantsPanel';
import { EricStudiesPanel } from '@/components/EricStudiesPanel';
import { ExhibitionNoticesPanel } from '@/components/ExhibitionNoticesPanel';
import {
  COLLECTION_GROUPS,
  COLLECTION_PAGE_SIZE,
  getObjectsInGroup,
  groupPageCount,
  groupPageHref,
  imageUrl,
  MUSEUMS,
  type CollectionGroup,
} from '@/lib/collections';
import { getLearnTopic, getGlossaryTerm, getCreator } from '@/lib/education';

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://catzye.com';

/**
 * One page of a collection group. The first page carries the group's essay and
 * its reading links; later pages carry the summary and the pictures, so each
 * stays light enough to load quickly.
 */
export function CollectionGroupView({ g, page }: { g: CollectionGroup; page: number }) {
  const all = getObjectsInGroup(g.slug);
  const pages = groupPageCount(g.slug);
  const start = (page - 1) * COLLECTION_PAGE_SIZE;
  const objects = all.slice(start, start + COLLECTION_PAGE_SIZE);
  const url = `${BASE}${groupPageHref(g.slug, page)}`;

  const learn = g.related.learn.map(getLearnTopic);
  const glossary = g.related.glossary.map(getGlossaryTerm);
  const creators = g.related.creators.map(getCreator);
  const links = [
    ...learn.filter(Boolean).map((t) => ({ href: `/learn/${t!.slug}`, label: t!.title, kind: 'Guide' })),
    ...glossary.filter(Boolean).map((t) => ({ href: `/glossary/${t!.slug}`, label: t!.term, kind: 'Glossary' })),
    ...creators.filter(Boolean).map((c) => ({ href: `/wiki/creator/${c!.slug}`, label: c!.name, kind: 'Creator' })),
  ];

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: page > 1 ? `${g.title}, page ${page}` : g.title,
    description: g.summary,
    url,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: all.length,
      itemListElement: objects.map((o, i) => ({
        '@type': 'ListItem',
        position: start + i + 1,
        item: {
          '@type': 'VisualArtwork',
          name: o.title,
          url: o.link,
          image: imageUrl(o, 1200),
          ...(o.artist && { creator: { '@type': 'Person', name: o.artist } }),
          ...(o.date && { dateCreated: o.date }),
          ...(o.medium && { artMedium: o.medium }),
          license: 'https://creativecommons.org/publicdomain/zero/1.0/',
        },
      })),
    },
  };

  const index = COLLECTION_GROUPS.findIndex((x) => x.slug === g.slug);
  const museums = [...new Set(all.map((o) => o.museum))].map((m) => MUSEUMS[m].name);
  const others = COLLECTION_GROUPS.filter((x) => x.slug !== g.slug);
  const crumbs = [
    { name: 'Home', href: '/' },
    { name: 'Collections', href: '/collections' },
    { name: g.title, href: `/collections/${g.slug}` },
    ...(page > 1 ? [{ name: `Page ${page}`, href: groupPageHref(g.slug, page) }] : []),
  ];

  const pager =
    pages > 1 ? (
      <nav className="flex flex-wrap items-center justify-center gap-2 mt-10" aria-label={`${g.title} pages`}>
        {Array.from({ length: pages }, (_, i) => i + 1).map((p) => {
          const from = (p - 1) * COLLECTION_PAGE_SIZE + 1;
          const to = Math.min(p * COLLECTION_PAGE_SIZE, all.length);
          return p === page ? (
            <span key={p} aria-current="page" className="chip px-3.5 py-1.5 text-sm font-semibold text-ink dark:text-parchment">
              {from}–{to}
            </span>
          ) : (
            <Link key={p} href={groupPageHref(g.slug, p)} className="chip px-3.5 py-1.5 text-sm text-ink-2 dark:text-parchment/80">
              {from}–{to}
            </Link>
          );
        })}
      </nav>
    ) : null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Breadcrumbs items={crumbs} className="max-w-reading mx-auto mb-5" />

      <header className="max-w-reading mx-auto mb-8">
        <p className="eyebrow mb-3">
          {museums.join(' · ')} · {index + 1} of {COLLECTION_GROUPS.length}
        </p>
        <h1 className="font-display text-3xl md:text-[2.6rem] font-bold tracking-tight leading-tight text-ink dark:text-parchment">
          {g.title}
          {page > 1 && <span className="text-ink-muted dark:text-parchment/55"> — page {page}</span>}
        </h1>
        <p className="mt-4 bubble text-lg leading-relaxed text-ink dark:text-parchment/90">{g.summary}</p>
      </header>

      {page === 1 && (
        <section className="max-w-reading mx-auto ref-prose mb-10" dangerouslySetInnerHTML={{ __html: g.intro }} />
      )}

      {page === 1 && links.length > 0 && (
        <nav className="max-w-reading mx-auto mb-12" aria-label="Read alongside">
          <p className="eyebrow mb-2">Read alongside</p>
          <ul className="flex flex-wrap gap-2">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="chip px-3.5 py-1.5 text-sm text-ink-2 dark:text-parchment/80">
                  {l.kind}: {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <h2 className="chapter-title text-xl mb-6">
        <span>
          {pages > 1
            ? `Pictures ${start + 1}–${start + objects.length} of ${all.length}`
            : `${all.length} ${all.length === 1 ? 'picture' : 'pictures'}`}
        </span>
      </h2>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {objects.map((o, i) => (
          <li key={o.id}>
            <CollectionObjectCard obj={o} eager={page === 1 && i < 3} />
          </li>
        ))}
      </ul>

      {pager}

      {page === 1 && <ExhibitionNoticesPanel group={g.slug} className="max-w-reading mx-auto mt-10" />}
      {page === 1 && <EricStudiesPanel kind="collection" slug={g.slug} className="max-w-reading mx-auto mt-10" />}
      {page === 1 && <NehGrantsPanel kind="collection" slug={g.slug} className="max-w-reading mx-auto mt-6" />}

      <p className="text-sm text-ink-muted dark:text-parchment/55 mt-10 text-center leading-relaxed">
        Images and records: Smithsonian Open Access — the Freer Gallery of Art (National Museum
        of Asian Art) and Cooper Hewitt, Smithsonian Design Museum — CC0. Each picture links to
        its page at the museum.
      </p>

      <nav className="border-t border-line pt-6 mt-10" aria-label="Other groups">
        <p className="eyebrow mb-3">More from the collection</p>
        <ul className="flex flex-wrap gap-2">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/collections/${o.slug}`} className="chip px-3.5 py-1.5 text-sm text-ink-2 dark:text-parchment/80">
                {o.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
