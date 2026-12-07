import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CollectionObjectCard } from '@/components/CollectionObjectCard';
import { NehGrantsPanel } from '@/components/NehGrantsPanel';
import { COLLECTION_GROUPS, getCollectionGroup, getObjectsInGroup, imageUrl, MUSEUMS } from '@/lib/collections';
import { getLearnTopic, getGlossaryTerm, getCreator } from '@/lib/education';
import { documentTitle, metaDescription } from '@/lib/seo';

export const revalidate = false;
export const dynamicParams = false;

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://catzye.com';

interface Props {
  params: Promise<{ group: string }>;
}

export function generateStaticParams() {
  return COLLECTION_GROUPS.map((g) => ({ group: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = getCollectionGroup((await params).group);
  if (!g) return {};
  const title = `${g.title} in the Smithsonian`;
  const description = metaDescription(g.summary);
  const first = getObjectsInGroup(g.slug)[0];
  return {
    title: documentTitle(title),
    description,
    alternates: { canonical: `${BASE}/collections/${g.slug}` },
    openGraph: {
      siteName: 'Catzye',
      locale: 'en_US',
      type: 'website',
      title,
      description,
      url: `${BASE}/collections/${g.slug}`,
      images: first ? [{ url: imageUrl(first, 1200) }] : undefined,
    },
  };
}

export default async function CollectionGroupPage({ params }: Props) {
  const g = getCollectionGroup((await params).group);
  if (!g) notFound();
  const objects = getObjectsInGroup(g.slug);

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
    name: g.title,
    description: g.summary,
    url: `${BASE}/collections/${g.slug}`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: objects.length,
      itemListElement: objects.slice(0, 100).map((o, i) => ({
        '@type': 'ListItem',
        position: i + 1,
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
  const museums = [...new Set(objects.map((o) => o.museum))].map((m) => MUSEUMS[m].name);
  const others = COLLECTION_GROUPS.filter((x) => x.slug !== g.slug);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Breadcrumbs
        items={[
          { name: 'Home', href: '/' },
          { name: 'Collections', href: '/collections' },
          { name: g.title, href: `/collections/${g.slug}` },
        ]}
        className="mb-5"
      />

      <header className="max-w-reading mx-auto mb-8">
        <p className="eyebrow mb-3">
          {museums.join(' · ')} · {index + 1} of {COLLECTION_GROUPS.length}
        </p>
        <h1 className="font-display text-3xl md:text-[2.6rem] font-bold tracking-tight leading-tight text-ink dark:text-parchment">
          {g.title}
        </h1>
        <p className="mt-4 bubble text-lg leading-relaxed text-ink dark:text-parchment/90">{g.summary}</p>
      </header>

      <section className="max-w-reading mx-auto ref-prose mb-10" dangerouslySetInnerHTML={{ __html: g.intro }} />

      {links.length > 0 && (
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
          {objects.length} {objects.length === 1 ? 'picture' : 'pictures'}
        </span>
      </h2>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {objects.map((o, i) => (
          <li key={o.id}>
            <CollectionObjectCard obj={o} eager={i < 3} />
          </li>
        ))}
      </ul>

      <NehGrantsPanel kind="collection" slug={g.slug} className="max-w-reading mx-auto mt-10" />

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
