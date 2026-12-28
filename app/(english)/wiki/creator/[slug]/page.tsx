import type { Metadata } from 'next';
import { linkReferenceMentions } from '@/lib/reference-links';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { OnThisPage } from '@/components/OnThisPage';
import { extractHeadings, injectHeadingIds, splitStandfirst } from '@/lib/headings';
import { UpdatedLine } from '@/components/UpdatedLine';
import { ShelfNeighbours } from '@/components/ShelfNeighbours';
import { LocAuthorityPanel } from '@/components/LocAuthorityPanel';
import { CreatorPortrait } from '@/components/CreatorPortrait';
import { getPortrait } from '@/lib/portraits';
import { CollectionStrip } from '@/components/CollectionStrip';
import { LibraryBooksPanel } from '@/components/LibraryBooksPanel';
import { SeattleCreatorPanel } from '@/components/SeattleCreatorPanel';
import { NehGrantsPanel } from '@/components/NehGrantsPanel';
import { UraaNoticesPanel } from '@/components/UraaNoticesPanel';
import { EricStudiesPanel } from '@/components/EricStudiesPanel';
import { WikidataAwardsPanel } from '@/components/WikidataAwardsPanel';
import { getLocAuthority, locYear } from '@/lib/collections';
import { notFound } from 'next/navigation';
import { getCreator, getAllCreators, getWorksByCreator, getWorksBySlugs, getLearnTopic, type Creator, type Work } from '@/lib/education';
import { fullerDescription, splitReading, documentTitle } from '@/lib/seo';
import { X_HANDLE } from '@/lib/social';

export const revalidate = false; // content is baked in at build time — never revalidate

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://catzye.com';

interface Props {
  params: Promise<{ slug: string }>;
}

// Prerendered at build, ISR thereafter — see the note on the glossary route.
// Every valid slug comes from a closed, file-backed set, so anything outside
// generateStaticParams is a genuine 404 and there is nothing to render on
// demand. Saying so lets Next 404 at the routing layer.
export const dynamicParams = false;

export async function generateStaticParams() {
  const creators = await getAllCreators();
  return creators.map((c) => ({ slug: c.slug }));
}

const ROLE_TITLE: Record<string, string> = {
  mangaka: 'Manga Artist',
  writer: 'Manga Writer',
  illustrator: 'Illustrator',
  studio: 'Manga Studio',
  duo: 'Manga Duo',
  director: 'Director',
};

function list(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

// A creator is searched for by name together with the works, so the snippet
// names both before the biography — which often opens on neither.
function creatorLead(creator: Creator, works: Work[]): string {
  const role = (ROLE_TITLE[creator.role] ?? creator.role).toLowerCase();
  const aside = [creator.nativeName, creator.bornYear && `born ${creator.bornYear}`].filter(Boolean).join(', ');
  const known = works.length > 0 ? ` known for ${list(works.slice(0, 3).map((w) => w.title))}` : '';
  const article = /^[aeiou]/.test(role) ? 'an' : 'a';
  return `${creator.name}${aside ? ` (${aside})` : ''} is ${article} ${role}${known}.`;
}


export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const creator = await getCreator(slug);
  if (!creator) return {};
  const url = `${BASE}/wiki/creator/${creator.slug}`;
  const role = ROLE_TITLE[creator.role] ?? creator.role;
  const title = `${creator.name}: ${role}, Works & Biography`;
  const notable = await getWorksBySlugs(creator.notableWorks);
  const description = fullerDescription(creatorLead(creator, notable), creator.bioSource ?? creator.bio);
  const ogImage = `/og?title=${encodeURIComponent(creator.name)}`;
  return {
    title: documentTitle(title),
    description,
    alternates: { canonical: url },
    openGraph: {
      siteName: 'Catzye',
      locale: 'en_US',
      title,
      description,
      url,
      type: 'profile',
      images: [{ url: creator.imageUrl ?? ogImage, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', site: X_HANDLE, title, description, images: [creator.imageUrl ?? ogImage] },
  };
}

export default async function CreatorPage({ params }: Props) {
  const { slug } = await params;
  const creator = await getCreator(slug);
  if (!creator) notFound();

  // Credits come from both directions: works that list this creator, plus any
  // notableWorks the profile names explicitly. Merged and de-duplicated so a
  // work appears once regardless of which side recorded the relationship.
  const [credited, notable] = await Promise.all([
    getWorksByCreator(creator.slug),
    getWorksBySlugs(creator.notableWorks),
  ]);
  const seen = new Set<string>();
  const works = [...notable, ...credited].filter((w) => {
    if (seen.has(w.slug)) return false;
    seen.add(w.slug);
    return true;
  });
  const split = splitReading(creator.body);
  const body = injectHeadingIds(split.body);
  const reading = split.reading;
  const headings = extractHeadings(body);
  const { standfirst, rest } = splitStandfirst(body);
  const guide = getLearnTopic(`where-to-start-with-${creator.slug}`);
  const loc = getLocAuthority(creator.slug);
  const portrait = getPortrait(creator.slug);
  const locBorn = loc && !creator.bornYear ? locYear(loc.birthDate) : null;
  // A studio or a pair of authors is a group, not one person: no job title or birth date.
  const isGroup = creator.role === 'studio' || creator.role === 'duo';
  const personLd = {
    '@context': 'https://schema.org',
    '@type': isGroup ? 'Organization' : 'Person',
    '@id': `${BASE}/wiki/creator/${creator.slug}#person`,
    name: creator.name,
    ...(creator.nativeName && { alternateName: creator.nativeName }),
    url: `${BASE}/wiki/creator/${creator.slug}`,
    ...(!isGroup && { jobTitle: ROLE_TITLE[creator.role] ?? creator.role }),
    description: creator.bioSource ?? creator.bio,
    ...((creator.imageUrl ?? portrait?.thumb) && { image: creator.imageUrl ?? portrait?.thumb }),
    ...(isGroup ? {} : creator.bornYear ? { birthDate: String(creator.bornYear) } : locBorn ? { birthDate: String(locBorn) } : {}),
    ...(!isGroup && loc?.deathDate && locYear(loc.deathDate) && { deathDate: loc.deathDate.replace(/\?$/, '') }),
    // The national library's identifier for the same person.
    ...(loc && { sameAs: [loc.uri] }),
    // The works point back here through their own `author` @id; listing them
    // as knowsAbout would claim them as subjects rather than creations.
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />

      <Breadcrumbs
        items={[
          { name: 'Home', href: '/' },
          { name: 'Wiki', href: '/wiki' },
          { name: creator.name, href: `/wiki/creator/${creator.slug}` },
        ]}
      />

      <div className="flex items-start justify-between gap-5">
        <div className="min-w-0">
          <span className="inline-block eyebrow text-gold mb-2">
            {creator.role}
          </span>

          <h1 className="font-display text-3xl md:text-[2.6rem] font-bold tracking-tight leading-tight text-ink dark:text-parchment mb-2">{creator.name}</h1>

          {creator.nativeName && (
            <p lang="ja" className="text-lg text-gray-500 dark:text-gray-400 mb-3">{creator.nativeName}</p>
          )}
          {creator.bornYear && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Born {creator.bornYear}</p>
          )}
        </div>
        {portrait && <CreatorPortrait portrait={portrait} name={creator.name} />}
      </div>

      <p className="mt-4 bubble text-lg md:text-xl leading-relaxed text-ink dark:text-parchment/90 mb-8">
        {creator.bioSource ?? creator.bio}
      </p>

      {guide && (
        <Link
          href={`/learn/${guide.slug}`}
          className="group block mb-8 p-4 border-2 border-[rgb(var(--ink-line))] rounded-sm hover:border-primary/40 transition-colors"
        >
          <span className="eyebrow block mb-1">Reading guide</span>
          <span className="font-display text-lg font-semibold text-ink dark:text-parchment group-hover:text-primary transition-colors">
            {guide.title} →
          </span>
        </Link>
      )}

      {standfirst && <div className="ref-prose" dangerouslySetInnerHTML={{ __html: standfirst }} />}

      <OnThisPage headings={headings} />

      <div
        className="ref-prose"
        dangerouslySetInnerHTML={{ __html: linkReferenceMentions(rest, `/wiki/creator/${creator.slug}`) }}
      />

      <UpdatedLine
        url={`${BASE}/wiki/creator/${creator.slug}`}
        name={creator.name}
        updatedAt={creator.updatedAt}
        about={`${BASE}/wiki/creator/${creator.slug}#person`}
        className="mt-6"
      />

      {loc && <LocAuthorityPanel authority={loc} bornYear={creator.bornYear} className="mt-8" />}

      <CollectionStrip kind="creators" slug={creator.slug} className="mt-10" />

      <LibraryBooksPanel slug={creator.slug} className="mt-8" />
      <SeattleCreatorPanel slug={creator.slug} works={works} className="mt-6" />

      <NehGrantsPanel kind="creator" slug={creator.slug} className="mt-6" />
      <WikidataAwardsPanel kind="creator" slug={creator.slug} className="mt-6" />
      <UraaNoticesPanel kind="creator" slug={creator.slug} className="mt-6" />
      <EricStudiesPanel kind="creator" slug={creator.slug} className="mt-6" />

      {works.length > 0 && (
        <section className="mt-10 pt-6 border-t border-site-border">
          <h2 className="chapter-title text-lg mb-5"><span>Works in this reference</span></h2>
          <ul className="border-2 border-[rgb(var(--ink-line))] rounded-sm divide-y divide-site-border">
            {works.map((w) => (
              <li key={w.slug}>
                <Link href={`/wiki/series/${w.slug}`} className="flex items-baseline gap-3 p-3 hover:bg-primary/5 transition-colors group">
                  <span className="font-bold text-sm group-hover:text-primary transition-colors">{w.title}</span>
                  {w.startYear && (
                    <span className="text-xs text-gray-400 flex-shrink-0">{w.startYear}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}


      {reading && <div className="ref-prose mt-12" dangerouslySetInnerHTML={{ __html: reading }} />}

      <ShelfNeighbours
        title={creator.name}
        selfHref={`/wiki/creator/${creator.slug}`}
        className="mt-10"
      />
    </div>
  );
}
