import { notFound } from 'next/navigation';
import { markLanguages } from '@/lib/lang';
import type { Metadata } from 'next';
import { documentTitle, guideDescription } from '@/lib/seo';
import { linkReferenceMentions } from '@/lib/reference-links';
import Link from 'next/link';
import { Breadcrumbs, crumbsFromLd } from '@/components/Breadcrumbs';
import { ShelfBadge } from '@/components/ShelfBadge';
import { ShelfNeighbours } from '@/components/ShelfNeighbours';
import Image from 'next/image';
import { getGuide, getAllGuides } from '@/lib/guides';
import { ARCHIVE_CATEGORIES, CATEGORIES } from '@/lib/types';

function buildFaqSchema(html: string): object | null {
  const parts = html.split(/<h2[^>]*>/i);
  const entities: Array<{ question: string; answer: string }> = [];
  for (let i = 1; i < parts.length; i++) {
    const closeIdx = parts[i].indexOf('</h2>');
    if (closeIdx === -1) continue;
    const question = parts[i].slice(0, closeIdx).replace(/<[^>]+>/g, '').trim();
    const answerHtml = parts[i].slice(closeIdx + 5).split(/<h2/i)[0];
    const answer = answerHtml
      .replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 600);
    if (question && answer.length > 40) entities.push({ question, answer });
  }
  if (entities.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: entities.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
}

export const revalidate = false; // static — guide content never changes at runtime

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://catzye.com';

interface Props {
  params: Promise<{ category: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const guide = getGuide(category);
  if (!guide) return {};
  const url = `${BASE}/${category}/guide`;
  return {
    title: documentTitle(guide.resultTitle ?? guide.title),
    description: guideDescription(guide.subtitle, guide.body),
    alternates: { canonical: url },
    openGraph: {
      siteName: 'Catzye',
      locale: 'en_US',
      title: guide.title,
      description: guideDescription(guide.subtitle, guide.body),
      url,
      type: 'article',
      images: [{ url: guide.heroImage.src, width: 1200, height: 630, alt: guide.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: guide.title,
      description: guideDescription(guide.subtitle, guide.body),
      images: [guide.heroImage.src],
    },
  };
}

export function generateStaticParams() {
  return getAllGuides().map((g) => ({ category: g.slug }));
}

export default async function GuidePage({ params }: Props) {
  const { category } = await params;

  const validCategory = CATEGORIES.find((c) => c.slug === category);
  if (!validCategory) notFound();

  const guide = getGuide(category);
  if (!guide) notFound();

  // Seven of the ten guides sit on a slug with no archive behind it (the empty
  // archive redirects back here), so they climb to the guides index instead.
  const hasArchive = ARCHIVE_CATEGORIES.some((c) => c.slug === category);
  const parent = hasArchive
    ? { href: `/${category}`, label: validCategory.label }
    : { href: '/guides', label: 'Guides' };

  const faqSchema = buildFaqSchema(guide.body);

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE },
      { '@type': 'ListItem', position: 2, name: parent.label, item: `${BASE}${parent.href}` },
      { '@type': 'ListItem', position: 3, name: 'Guide', item: `${BASE}/${category}/guide` },
    ],
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <Breadcrumbs items={crumbsFromLd(breadcrumbLd)} className="mb-5" />

      {/* Hero image */}
      <div className="relative w-full h-72 md:h-96 mb-8 rounded-sm overflow-hidden">
        <Image
          src={guide.heroImage.src}
          alt={guide.heroImage.alt}
          fill
          sizes="(max-width: 896px) 100vw, 896px"
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        {/* Image credit */}
        <p className="absolute bottom-3 right-3 text-2xs text-white/60">
          Photo by{' '}
          {guide.heroImage.creditUrl ? (
            <a href={guide.heroImage.creditUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-white/90">
              {guide.heroImage.credit}
            </a>
          ) : (
            guide.heroImage.credit
          )}
          {' '}· {guide.heroImage.license}
        </p>
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary border border-primary px-2 py-0.5">
            {validCategory.label}
          </span>
          <span className="text-xs text-site-gray">{guide.readingTime} min read</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-semibold leading-tight mb-3">{guide.title}</h1>

        <ShelfBadge title={guide.title} showSum className="mb-4" />
        <p className="text-site-gray text-lg leading-relaxed">{guide.subtitle}</p>
      </div>

      {/* Divider */}
      <div className="flex items-center gap-4 mb-8">
        <span className="flex-1 h-px bg-site-border" />
        <span className="w-2 h-2 bg-primary rotate-45 flex-shrink-0" />
        <span className="flex-1 h-px bg-site-border" />
      </div>

      {/* Article body */}
      <article
        className="prose prose-sm md:prose-base max-w-none
          prose-headings:font-semibold prose-headings:uppercase prose-headings:tracking-tight prose-headings:text-gray-900
          prose-h2:text-xl prose-h2:mt-10 prose-h2:mb-4 prose-h2:border-l-4 prose-h2:border-primary prose-h2:pl-3
          prose-p:text-gray-700 prose-p:leading-relaxed prose-p:mb-5
          prose-a:text-primary prose-a:no-underline hover:prose-a:underline
          prose-strong:text-gray-900
          prose-ul:text-gray-700 prose-li:mb-1"
        dangerouslySetInnerHTML={{ __html: markLanguages(linkReferenceMentions(guide.body, `/${guide.slug}/guide`)) }}
      />

      <ShelfNeighbours
        title={guide.title}
        selfHref={`/${guide.slug}/guide`}
        className="mt-10"
      />

      <nav aria-label="More section guides" className="mt-10 pt-6 border-t border-site-border">
        <h2 className="chapter-title text-lg mb-4"><span>More section guides</span></h2>
        <ul className="flex flex-wrap gap-2">
          {getAllGuides()
            .filter((g) => g.slug !== guide.slug)
            .map((g) => (
              <li key={g.slug}>
                <Link href={`/${g.slug}/guide`} className="chip px-3.5 py-1.5 text-sm text-ink-2 dark:text-parchment/80">
                  {CATEGORIES.find((c) => c.slug === g.slug)?.label ?? g.title}
                </Link>
              </li>
            ))}
        </ul>
      </nav>

      {/* Footer nav */}
      <div className="mt-12 pt-8 border-t border-site-border flex items-center justify-between">
        <Link
          href={parent.href}
          className="py-1.5 text-xs font-bold text-site-gray hover:text-primary transition-colors flex items-center gap-1"
        >
          ← Back to {hasArchive ? validCategory.label : 'all guides'}
        </Link>
        <Link
          href="/"
          className="py-1.5 text-xs font-bold text-site-gray hover:text-primary transition-colors"
        >
          Home
        </Link>
      </div>
    </div>
  );
}
