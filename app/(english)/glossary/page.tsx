import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs, crumbsFromLd } from '@/components/Breadcrumbs';
import { getAllGlossaryTerms, groupByInitial, GLOSSARY_CATEGORIES } from '@/lib/education';

export const revalidate = false; // content is baked in at build time — never revalidate

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://catzye.com';

export const metadata: Metadata = {
  title: 'Manga Glossary — Every Term, Explained',
  description:
    'A plain-English glossary of manga and anime terminology: demographics, genres, craft, industry and fandom terms, each defined and explained with examples.',
  alternates: { canonical: `${BASE}/glossary` },
  openGraph: {
    siteName: 'Catzye',
    locale: 'en_US',
    type: 'website',
    title: 'Manga Glossary — Every Term, Explained',
    description: 'Plain-English definitions for manga and anime terminology.',
    url: `${BASE}/glossary`,
    images: [{ url: `/og?title=${encodeURIComponent('Manga Glossary')}`, width: 1200, height: 630 }],
  },
};

export default async function GlossaryIndexPage() {
  const terms = await getAllGlossaryTerms();
  const groups = groupByInitial(terms);
  const letters = [...groups.keys()];

  // DefinedTermSet is the correct container type for a glossary and lets each
  // entry's DefinedTerm point back here via inDefinedTermSet.
  const setLd = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    '@id': `${BASE}/glossary`,
    name: 'Catzye Manga Glossary',
    description: 'Definitions of manga and anime terminology.',
    url: `${BASE}/glossary`,
    hasDefinedTerm: terms.slice(0, 100).map((t) => ({
      '@type': 'DefinedTerm',
      name: t.term,
      description: t.shortDefSource ?? t.shortDef,
      url: `${BASE}/glossary/${t.slug}`,
    })),
  };

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE },
      { '@type': 'ListItem', position: 2, name: 'Glossary', item: `${BASE}/glossary` },
    ],
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(setLd) }} />

      <Breadcrumbs items={crumbsFromLd(breadcrumbLd)} className="mb-5" />

      <h1 className="text-3xl md:text-4xl font-semibold tracking-tight mb-3">Manga Glossary</h1>
      <p className="text-gray-600 dark:text-gray-300 mb-8 max-w-2xl">
        The words that turn up when people read or talk about manga: Japanese terms for genres and
        magazines, the vocabulary of the printed page, publishing jargon and fan slang. Each of the{' '}
        {terms.length} entries says what the word means, where it comes from and when it is misused, with
        examples from real series. If you are new, start with <Link href="/glossary/shonen" className="text-gold hover:underline">shonen</Link>,{' '}
        <Link href="/glossary/tankobon" className="text-gold hover:underline">tankobon</Link> and{' '}
        <Link href="/glossary/mangaka" className="text-gold hover:underline">mangaka</Link>, which most of the others lean on.
      </p>


      {terms.length === 0 ? (
        <p className="text-sm text-gray-500">The glossary is being written. Check back shortly.</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-2 mb-8 pb-6 border-b border-site-border">
            {letters.map((l) => (
              <a
                key={l}
                href={`#letter-${l === "#" ? "other" : l}`}
                className="w-8 h-8 flex items-center justify-center font-sans text-sm font-medium border-2 border-[rgb(var(--ink-line))] hover:bg-primary hover:text-white hover:border-primary transition-colors rounded-full"
              >
                {l}
              </a>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 mb-10">
            {GLOSSARY_CATEGORIES.map((c) => {
              const n = terms.filter((t) => t.category === c.slug).length;
              if (n === 0) return null;
              return (
                <span key={c.slug} className="text-2xs font-bold uppercase tracking-wider px-3 py-1 bg-seal/[0.04] text-primary border border-primary/30 rounded-full">
                  {c.label} · {n}
                </span>
              );
            })}
          </div>

          {[...groups.entries()].map(([letter, items]) => (
            <section key={letter} id={`letter-${letter === "#" ? "other" : letter}`} className="mb-10 scroll-mt-24">
              <h2 className="chapter-title text-2xl mb-4"><span>{letter}</span></h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                {items.map((t) => (
                  <div key={t.slug}>
                    <dt className="font-display font-bold">
                      <Link href={`/glossary/${t.slug}`} className="hover:text-primary transition-colors">
                        {t.term}
                      </Link>
                    </dt>
                    <dd className="text-sm text-gray-600 dark:text-gray-300 leading-snug">{t.shortDefSource ?? t.shortDef}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </>
      )}

      <section className="max-w-2xl mt-12 pt-8 border-t border-line" aria-labelledby="using-the-glossary">
        <h2 id="using-the-glossary" className="chapter-title text-2xl mb-4"><span>Three things that help</span></h2>
        <p className="text-ink-2 dark:text-parchment/75 leading-relaxed mb-4">
          Some of these words name readers and not contents. <Link href="/glossary/shojo" className="text-gold hover:underline">Shōjo</Link> and <Link href="/glossary/seinen" className="text-gold hover:underline">seinen</Link> tell you which magazine a series ran in, so they do not describe a style of story. The guide to <Link href="/learn/shonen-seinen-shojo-josei-explained" className="text-gold hover:underline">the four labels</Link> goes through what they can and cannot tell you.
        </p>
        <p className="text-ink-2 dark:text-parchment/75 leading-relaxed mb-4">
          Others changed on the way into English. <Link href="/glossary/otaku" className="text-gold hover:underline">Otaku</Link> is friendlier abroad than it has been in Japan, and <Link href="/glossary/manga" className="text-gold hover:underline">manga</Link> itself means comics of any origin in Japanese. The entries mention such differences where they matter.
        </p>
        <p className="text-ink-2 dark:text-parchment/75 leading-relaxed mb-4">
          Spelling varies too. Japanese marks long vowels, English often drops them, and so you will meet both shōnen and shonen. They are the same word. The search box finds an entry under either spelling.
        </p>
      </section>
    </div>
  );
}
