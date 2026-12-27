import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllLearnTopics, LEARN_TRACKS } from '@/lib/education';
import { Breadcrumbs, crumbsFromLd } from '@/components/Breadcrumbs';

export const revalidate = false; // content is baked in at build time — never revalidate

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://catzye.com';

export const metadata: Metadata = {
  title: 'Learn Manga — Guides, Explainers & Reading Paths',
  description:
    'Learn how manga works, from first steps to craft and industry: what the genres mean, how a page is built, how the medium got here, and where to start reading.',
  alternates: { canonical: `${BASE}/learn` },
  openGraph: {
    siteName: 'Catzye',
    locale: 'en_US',
    type: 'website',
    title: 'Learn Manga — Guides, Explainers & Reading Paths',
    description: 'Structured explainers covering manga basics, genres, craft, history and industry.',
    url: `${BASE}/learn`,
    images: [{ url: `/og?title=${encodeURIComponent('Learn Manga')}`, width: 1200, height: 630 }],
  },
};

export default async function LearnHubPage() {
  const topics = await getAllLearnTopics();

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE },
      { '@type': 'ListItem', position: 2, name: 'Learn', item: `${BASE}/learn` },
    ],
  };

  const listLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Manga explainers',
    itemListElement: topics.slice(0, 100).map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.title,
      url: `${BASE}/learn/${t.slug}`,
    })),
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listLd) }} />

      <Breadcrumbs items={crumbsFromLd(breadcrumbLd)} className="mb-5" />

      <h1 className="text-3xl md:text-4xl font-semibold tracking-tight mb-3">Learn Manga</h1>
      <p className="text-gray-600 dark:text-gray-300 mb-10 max-w-2xl">
        These explainers answer the questions readers ask most, from which way to turn the page to how
        an artist gets paid. They are arranged in tracks. Each track is a short path that can be read
        straight through, and every page also stands alone, so you can go directly to the one question
        you came for. If manga is completely new to you, begin with the basics and then choose a genre.
      </p>


      <div className="space-y-10">
        {LEARN_TRACKS.map((track) => {
          const inTrack = topics.filter((t) => t.track === track.slug);
          return (
            <section key={track.slug} id={track.slug} className="scroll-mt-24">
              <div className="flex items-center gap-3 mb-2">
                <h2 className="chapter-title text-2xl tracking-tight"><span>{track.label}</span></h2>
                <span className="text-2xs font-bold text-gray-400 uppercase tracking-wider">
                  {inTrack.length} {inTrack.length === 1 ? 'lesson' : 'lessons'}
                </span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{track.blurb}</p>

              {inTrack.length === 0 ? (
                <p className="text-sm text-gray-400 italic">Coming soon.</p>
              ) : (
                <ol className="manga-panel divide-y divide-site-border">
                  {inTrack.map((t, i) => (
                    <li key={t.slug}>
                      <Link
                        href={`/learn/${t.slug}`}
                        className="flex items-start gap-4 p-4 hover:bg-primary/5 transition-colors group"
                      >
                        <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary text-xs font-semibold flex items-center justify-center mt-0.5">
                          {i + 1}
                        </span>
                        <span className="min-w-0">
                          <span className="block font-display font-bold text-[1.05rem] leading-snug group-hover:text-primary transition-colors">
                            {t.title}
                          </span>
                          <span className="block text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mt-0.5">
                            {t.summarySource ?? t.summary}
                          </span>
                        </span>
                        <span className="ml-auto flex-shrink-0 text-2xs font-bold uppercase tracking-wider text-gray-400 self-center">
                          {t.level}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          );
        })}
      </div>

      <section className="max-w-2xl mt-12 pt-8 border-t border-line" aria-labelledby="where-to-begin">
        <h2 id="where-to-begin" className="chapter-title text-2xl mb-4"><span>If you would rather have a route</span></h2>
        <p className="text-ink-2 dark:text-parchment/75 leading-relaxed mb-4">
          For a first week with manga, read <Link href="/learn/how-to-read-manga-right-to-left" className="text-gold hover:underline">how to read right to left</Link>, choose something from <Link href="/learn/twelve-manga-to-start-with" className="text-gold hover:underline">twelve manga to start with</Link> and see <Link href="/learn/where-to-read-manga-legally" className="text-gold hover:underline">where to read it legally</Link>. That is enough theory. The rest can wait until you have finished a volume and have questions.
        </p>
        <p className="text-ink-2 dark:text-parchment/75 leading-relaxed mb-4">
          If you already read a lot and wonder how the pages work, go to <Link href="/learn/how-a-manga-page-is-composed" className="text-gold hover:underline">how a page is composed</Link> and then <Link href="/learn/how-manga-controls-pacing" className="text-gold hover:underline">how manga controls pacing</Link>. If you want to know why your favourite series has stopped, there is a page on <Link href="/learn/why-manga-series-go-on-hiatus" className="text-gold hover:underline">hiatuses</Link>.
        </p>
        <p className="text-ink-2 dark:text-parchment/75 leading-relaxed mb-4">
          Words you do not know are in the <Link href="/glossary" className="text-gold hover:underline">glossary</Link>, and longer recommendations by theme are in the <Link href="/guides" className="text-gold hover:underline">guides</Link>.
        </p>
      </section>
    </div>
  );
}
