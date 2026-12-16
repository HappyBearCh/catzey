import type { Metadata } from 'next';
import portraitData from '@/data/wikidata-portraits.json';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { getAllCreators, getWork } from '@/lib/education';
import {
  getAllLocAuthorities,
  getAllObjects,
  formatLocDate,
  LOC_RETRIEVED,
  COLLECTION_RETRIEVED,
  getLibraryBooks,
  getAllLocCharacters,
  LOC_CHARACTERS_RETRIEVED,
  getAllNehGrants,
  getLocClasses,
  getAllLocMagazineRecords,
  LOC_MAGAZINES_RETRIEVED,
  LOC_CLASSES_RETRIEVED,
  classMonth,
  timelineKey,
  NEH_RETRIEVED,
  IMLS_RETRIEVED,
  FEDERAL_RETRIEVED,
  URAA_RETRIEVED,
  ERIC_RETRIEVED,
  PUBMED_RETRIEVED,
  COPYRIGHT_RETRIEVED,
  SEATTLE_RETRIEVED,
  getAllSeattleCheckouts,
  CREC_RETRIEVED,
  CPSC_RETRIEVED,
  ROYALTY_RETRIEVED,
  HEARINGS_RETRIEVED,
  EXHIBITIONS_RETRIEVED,
  WIKIDATA_AWARDS_RETRIEVED,
  getAllWikidataAwards,
  getAllWikidataCreatorAwards,
  SMITHSONIAN_OBJECTS_RETRIEVED,
  getAllSmithsonianObjects,
  COURT_RETRIEVED,
  getAllCourtRecords,
  getAllCopyrightRecords,
  getAllPubmedStudies,
  getAllEricStudies,
  getAllUraaNotices,
  USASPENDING_URL,
  getAllFederalAwards,
  IMLS_DATASET_URL,
  getAllImlsGrants,
  NEH_DATASET_URL,
  LIBRARY_RETRIEVED,
  COLLECTION_GROUPS,
  locGenreTimeline,
  glossarySlugsWithLocTerms,
  LOC_TERMS_RETRIEVED,
  getAllLocWorks,
  locUniformTitle,
  LOC_WORKS_RETRIEVED,
  creatorCatalogueYears,
  englishRecordMakers,
  locRecordDate,
  libraryName,
  formatLocDate as formatDay,
  LOC_DATES_RETRIEVED,
} from '@/lib/collections';
import { CatalogueYearsChart } from '@/components/CatalogueYearsChart';
import { getAllWorks } from '@/lib/education';
import { titleValue } from '@/lib/number-groups';
import { getAllGlossaryTerms } from '@/lib/education';
import { documentTitle } from '@/lib/seo';

export const revalidate = false;

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://catzye.com';
const TITLE = 'Open Data: U.S. Public Datasets Behind Catzye';
const DESCRIPTION =
  'How Catzye uses U.S. public data — Library of Congress records, Smithsonian Open Access, NEH grants: what was taken, how it was matched, what was left out.';

const PORTRAITS_RETRIEVED = portraitData.retrieved;
const portraitCount = Object.keys(portraitData.creators).length;

export const metadata: Metadata = {
  title: documentTitle(TITLE),
  description: DESCRIPTION,
  alternates: { canonical: `${BASE}/open-data` },
  openGraph: {
    siteName: 'Catzye',
    locale: 'en_US',
    type: 'website',
    title: TITLE,
    description: DESCRIPTION,
    url: `${BASE}/open-data`,
    images: [{ url: `/og?title=${encodeURIComponent('Open Data')}`, width: 1200, height: 630 }],
  },
};

const MATCH_LABEL = {
  'native-script': 'Japanese or Korean name',
  'romanized+year': 'Name and birth year',
  'romanized+work': 'Name and a cited work',
  reviewed: 'Checked individually',
} as const;

export default async function OpenDataPage() {
  const creators = await getAllCreators();
  const authorities = getAllLocAuthorities();
  const byName = new Map(creators.map((c) => [c.slug, c]));
  const rows = authorities
    .map((a) => ({ a, c: byName.get(a.slug)! }))
    .filter((r) => r.c)
    .sort((x, y) => x.c.name.localeCompare(y.c.name));
  const reviewed = authorities.filter((a) => a.matchedBy === 'reviewed').length;
  const unmatched = creators.filter((c) => !authorities.some((a) => a.slug === c.slug));
  const objects = getAllObjects();
  const prints = objects.filter((o) => o.museum === 'cooper-hewitt').length;
  const books = getLibraryBooks();
  const characterLists = getAllLocCharacters();
  const characterCount = characterLists.reduce((n, l) => n + l.characters.length, 0);
  const characterSeries = characterLists.length;
  const magazineLists = getAllLocMagazineRecords();
  const magazineEntries = magazineLists.length;
  const withMagazineRecord = magazineLists.filter((m) => m.records.some((r) => r.role === 'magazine')).length;
  const magazineRecordCount = magazineLists.reduce((n, m) => n + m.records.length, 0);
  const magazineSeriesLinks = magazineLists.reduce((n, m) => n + m.records.filter((r) => r.citedSeries).length, 0);
  const grants = getAllNehGrants();
  const federal = getAllFederalAwards();
  const uraa = getAllUraaNotices();
  const eric = getAllEricStudies();
  const pubmed = getAllPubmedStudies();
  const copyright = getAllCopyrightRecords();
  const seattle = getAllSeattleCheckouts().sort((a, b) => b.data.total - a.data.total);
  const seattleTotal = seattle.reduce((n, s) => n + s.data.total, 0);
  const wdAwards = getAllWikidataAwards();
  const wdAwardCount = wdAwards.reduce((n, s) => n + s.awards.length, 0);
  const wdCreatorAwards = getAllWikidataCreatorAwards();
  const wdCreatorAwardCount = wdCreatorAwards.reduce((n, s) => n + s.awards.length, 0);
  const museumObjects = getAllSmithsonianObjects();
  const courts = getAllCourtRecords();
  const copyrightSeries = new Set(copyright.map((r) => r.slug)).size;
  const ericPlaced = eric.filter((s) => s.links.length > 0).length;
  const federalTotal = federal.reduce((sum, a) => sum + a.amount, 0);
  const federalYears = federal.map((a) => Number(a.date.slice(0, 4)));
  const federalAgencies = new Set(federal.map((a) => a.agency.replace(/ \(.*\)$/, ''))).size;
  // The one IMLS award that full-text searches for "manga" return; the prose below is written for it.
  const mangaStudy = getAllImlsGrants().find((g) => g.logNumber === 'RE-254943-OLS-23')!;
  const dollarsFmt = (n: number) => '$' + n.toLocaleString('en-US');
  const tezukaTotal = dollarsFmt(
    grants.filter((g) => g.links.some((l) => l.slug === 'osamu-tezuka')).reduce((n, g) => n + g.amount, 0),
  );
  const napierYear = grants.find((g) => g.number === 'FA-50633-04')?.year;
  const printedBooks = books.filter((b) => b.kind === 'printed').length;
  const booksWithCreators = books.filter((b) => b.creators.length > 0).length;
  const timeline = locGenreTimeline();
  type TimelineRow =
    | ({ kind: 'term'; key: number } & (typeof timeline)[number])
    | { kind: 'class'; key: number; c: ReturnType<typeof getLocClasses>[number] };
  const timelineRows: TimelineRow[] = [
    ...timeline.map((t) => ({ kind: 'term' as const, key: timelineKey(t.term.established!), ...t })),
    ...getLocClasses()
      .filter((c) => c.created)
      .map((c) => ({ kind: 'class' as const, key: timelineKey(c.created!), c })),
  ].sort((a, b) => a.key - b.key);
  const pairedTerms = glossarySlugsWithLocTerms().length;
  const termName = new Map(getAllGlossaryTerms().map((t) => [t.slug, t.term]));
  const series = await getAllWorks();
  const seriesTitle = new Map(series.map((w) => [w.slug, w.title]));
  const locWorks = getAllLocWorks();
  const withOriginal = locWorks.filter((w) => w.work).length;
  const nameOf = new Map(creators.map((c) => [c.slug, c.name]));
  const catalogueYears = creatorCatalogueYears();
  const chartYears = catalogueYears.map((y) => ({ ...y, names: y.creators.map((s) => nameOf.get(s) ?? s) }));
  const dated = authorities
    .map((a) => ({ a, d: locRecordDate(a.lccn) }))
    .filter((x): x is { a: (typeof authorities)[number]; d: NonNullable<ReturnType<typeof locRecordDate>> } => !!x.d)
    .sort((x, y) => x.d.created.localeCompare(y.d.created));
  const firstDated = dated[0];
  const early = dated.filter((x) => Number(x.d.created.slice(0, 4)) < 2004);
  const late = dated.filter((x) => Number(x.d.created.slice(0, 4)) >= 2004);
  const share = (xs: typeof dated) => Math.round((100 * xs.filter((x) => x.d.isLoc).length) / Math.max(xs.length, 1));
  const makers = englishRecordMakers();
  const englishTotal = makers.reduce((n, m) => n + m.count, 0);
  const sameShelf = locWorks.filter((w) => titleValue(locUniformTitle(w)) === titleValue(seriesTitle.get(w.slug) ?? '')).length;

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: TITLE,
    description: DESCRIPTION,
    url: `${BASE}/open-data`,
    citation: [
      {
        '@type': 'Dataset',
        name: 'Library of Congress Genre/Form Terms and Subject Headings',
        url: 'https://id.loc.gov/',
        creator: { '@type': 'Organization', name: 'Library of Congress' },
      },
      {
        '@type': 'Dataset',
        name: 'Library of Congress Name Authority File',
        url: 'https://id.loc.gov/authorities/names.html',
        creator: { '@type': 'Organization', name: 'Library of Congress' },
      },
      {
        '@type': 'Dataset',
        name: 'Library of Congress Name Authority File: name-title records',
        url: 'https://id.loc.gov/authorities/names.html',
        creator: { '@type': 'Organization', name: 'Library of Congress' },
      },
      {
        '@type': 'Dataset',
        name: 'Smithsonian Open Access',
        url: 'https://www.si.edu/openaccess',
        license: 'https://creativecommons.org/publicdomain/zero/1.0/',
        creator: { '@type': 'Organization', name: 'Smithsonian Institution' },
      },
      {
        '@type': 'Dataset',
        name: 'Library of Congress Classification',
        url: 'https://id.loc.gov/authorities/classification.html',
        creator: { '@type': 'Organization', name: 'Library of Congress' },
      },
      {
        '@type': 'Dataset',
        name: 'National Endowment for the Humanities grant data',
        url: NEH_DATASET_URL,
        license: 'https://creativecommons.org/publicdomain/zero/1.0/',
        creator: { '@type': 'Organization', name: 'National Endowment for the Humanities' },
      },
      {
        '@type': 'Dataset',
        name: 'Institute of Museum and Library Services awarded grants',
        url: IMLS_DATASET_URL,
        creator: { '@type': 'Organization', name: 'Institute of Museum and Library Services' },
      },
      {
        '@type': 'Dataset',
        name: 'USAspending.gov federal award data',
        url: 'https://www.usaspending.gov',
        creator: { '@type': 'Organization', name: 'U.S. Department of the Treasury' },
      },
      {
        '@type': 'Dataset',
        name: 'Federal Register: lists of Notices of Intent to Enforce restored copyrights',
        url: 'https://www.federalregister.gov/developers/documentation/api/v1',
        creator: { '@type': 'Organization', name: 'U.S. Copyright Office' },
      },
      {
        '@type': 'Dataset',
        name: 'ERIC (Education Resources Information Center)',
        url: 'https://eric.ed.gov',
        creator: { '@type': 'Organization', name: 'Institute of Education Sciences' },
      },
      {
        '@type': 'Dataset',
        name: 'United States Courts Opinions (GovInfo)',
        url: 'https://www.govinfo.gov/app/collection/uscourts',
        creator: { '@type': 'Organization', name: 'U.S. Government Publishing Office' },
      },
      {
        '@type': 'Dataset',
        name: 'Copyright Public Records System',
        url: 'https://publicrecords.copyright.gov',
        creator: { '@type': 'Organization', name: 'U.S. Copyright Office' },
      },
      {
        '@type': 'Dataset',
        name: 'Wikidata',
        url: 'https://www.wikidata.org',
        creator: { '@type': 'Organization', name: 'Wikimedia Foundation' },
      },
      {
        '@type': 'Dataset',
        name: 'PubMed',
        url: 'https://pubmed.ncbi.nlm.nih.gov',
        creator: { '@type': 'Organization', name: 'National Library of Medicine' },
      },
      {
        '@type': 'Dataset',
        name: 'Congressional Record (GovInfo)',
        url: 'https://www.govinfo.gov/app/collection/crec',
        creator: { '@type': 'Organization', name: 'U.S. Government Publishing Office' },
      },
      {
        '@type': 'Dataset',
        name: 'Federal Register (GovInfo)',
        url: 'https://www.govinfo.gov/app/collection/fr',
        creator: { '@type': 'Organization', name: 'U.S. Government Publishing Office' },
      },
      {
        '@type': 'Dataset',
        name: 'Checkouts by Title (Seattle Public Library)',
        url: 'https://data.seattle.gov/Community-and-Culture/Checkouts-by-Title/tmmm-ytt6',
        creator: { '@type': 'Organization', name: 'City of Seattle' },
      },
      {
        '@type': 'Dataset',
        name: 'Recalls (Consumer Product Safety Commission)',
        url: 'https://www.cpsc.gov/Recalls',
        creator: { '@type': 'Organization', name: 'U.S. Consumer Product Safety Commission' },
      },
      {
        '@type': 'Dataset',
        name: 'Cable royalty distribution orders (Copyright Royalty Board)',
        url: 'https://www.crb.gov/',
        creator: { '@type': 'Organization', name: 'Library of Congress' },
      },
    ],
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Breadcrumbs
        items={[
          { name: 'Home', href: '/' },
          { name: 'Open data', href: '/open-data' },
        ]}
        className="mb-5"
      />

      <h1 className="font-display text-3xl md:text-[2.6rem] font-bold tracking-tight leading-tight text-ink dark:text-parchment mb-4">
        Open data
      </h1>
      <p className="bubble text-lg leading-relaxed text-ink dark:text-parchment/90 mb-10">
        A few kinds of fact on Catzye are not ours, and come instead from
        public datasets published by U.S. federal institutions. This page says what they are,
        how they were joined to the reference, and where they stop.
      </p>

      <div className="ref-prose">
        <h2 id="library-of-congress">The Library of Congress Name Authority File</h2>
        <p>
          When a U.S. library catalogues a book, it identifies the author against a shared file of
          names kept by the Library of Congress. Each record fixes one person: the authorized form
          of the name, the forms it appears in on title pages, dates, and the sources the
          cataloguer checked. It is published as linked open data at{' '}
          <a href="https://id.loc.gov/" rel="noopener">id.loc.gov</a>, with no key and no
          restriction.
        </p>
        <p>
          {rows.length} of our {creators.length} creators are matched to a record, and each
          creator page shows it. The match is strict, because a wrong record is worse than none —
          the file holds five people named Amano Akira, and two people written <span lang="ja">森薰</span> who were
          born five years apart. A record is
          accepted only when
        </p>
        <ul>
          <li>its Japanese or Korean form equals the name on our profile, and it also either
            describes a comics creator, cites one of the creator&rsquo;s works, or gives our birth
            year; or</li>
          <li>its romanized name equals ours, it describes a comics creator, and its birth year
            equals ours; or</li>
          <li>its romanized name equals ours and the cataloguer&rsquo;s own sources cite one of the
            creator&rsquo;s works on this site; or</li>
          <li>it was checked individually. {reviewed} records the rules could not reach — usually
            because the Library cites a work by its Japanese romanization, as <em>Shitī
            hantā</em> for City Hunter — were read one by one, and each is accepted only on a
            citation in the record itself, which the creator page quotes.</li>
        </ul>
        <p>
          Kanji variants (<span lang="ja">薰</span> and <span lang="ja">薫</span>, <span lang="ja">澤</span> and <span lang="ja">沢</span>) and katakana against hiragana are treated as the
          same name. Everything else is left unmatched rather than guessed. Names too short or
          too common for these rules — ONE, CLAMP, HERO, suu Morishita — were matched individually,
          each from the books its record cites, and {unmatched.length} creators still have no
          record shown.
        </p>
        <p>
          As a check, we compared our matches with the Library of Congress identifiers Wikidata
          gives for manga artists, in December 2026. They agreed on 185 creators and differed on
          five. In three, Wikidata points to the record for a real name or another pen name
          (Fujiko F. Fujio&rsquo;s real name, Fujimoto Hiroshi; Ikki Kajiwara&rsquo;s other pen
          name, Asao Takamori). In two, it points to a different person of the same name: the
          record its Tsukasa Abe gives cites a book on food additives, not{' '}
          <em>Frieren</em>. We kept ours in all five.
        </p>
        <p>
          The panels quote the Library rather than correct it, and the profiles were not
          rewritten to match. Where the two disagree on a birth year, the creator page says so.
          Comparing them did catch two mistakes of ours, which were fixed: a birth year
          two years out, and a profile still written in the present tense for an artist the
          Library&rsquo;s record shows had died.
        </p>
        <p>
          Snapshot taken {LOC_RETRIEVED} by <code>scripts/import-loc-authorities.ts</code>.
        </p>

        <h2 id="vocabularies">Library of Congress genre terms and subject headings</h2>
        <p>
          The Library also keeps the vocabularies libraries use to say what a book <em>is</em>{' '}
          (Genre/Form Terms) and what it is <em>about</em> (Subject Headings). {pairedTerms} glossary
          entries are paired with one, and the entry shows the Library&rsquo;s term, its own
          definition where it has written one, and the broader and narrower terms around it.
        </p>
        <p>
          Unlike the name matches, these pairings were made one by one, because a search for
          &ldquo;gutter&rdquo; returns roof gutters. Each is marked as either the same concept or
          only the nearest term the vocabulary has — Horror comics for horror manga, Cartoonists
          for mangaka. Only same-concept pairs are declared equivalent in the page&rsquo;s
          structured data. Snapshot taken {LOC_TERMS_RETRIEVED} by{' '}
          <code>scripts/import-loc-terms.ts</code>.
        </p>
        <p>
          The records also say when each term was established, and the dates tell their own
          story. The Library had no genre term for manga until November 2022; before that, a volume
          of <em>One Piece</em> could only be given the general term Comics (Graphic works). Its
          demographic terms followed between 2023 and 2025. Josei, at the time of the snapshot,
          still had none.
        </p>
      </div>

      <section className="mt-6 mb-10" aria-labelledby="timeline">
        <h3 id="timeline" className="chapter-title text-lg mb-4">
          <span>When the Library named manga&rsquo;s genres, and gave it shelves</span>
        </h3>
        <p className="text-sm text-ink-2 dark:text-parchment/75 mb-4 leading-relaxed">
          Genre terms name a kind of book; class numbers decide where it stands. The Library of
          Congress Classification has had a range for collections of comics since at least 1993,
          but the numbers that give each country&rsquo;s comics a place of their own were made in
          January 2024 — Japan&rsquo;s a week after the range that holds them. Class numbers are
          marked below; the rest are genre terms. Class records read {LOC_CLASSES_RETRIEVED} by{' '}
          <code>scripts/import-loc-classes.ts</code>.
        </p>
        <ol className="manga-panel divide-y divide-line">
          {timelineRows.map((row) =>
            row.kind === 'class' ? (
              <li key={row.c.code} className="flex gap-4 p-3 text-sm">
                <span className="w-32 shrink-0 font-display font-semibold text-gold">{classMonth(row.c.created!)}</span>
                <span>
                  <span className="eyebrow mr-2">Class number</span>
                  <a href={row.c.uri} rel="noopener" className="font-semibold hover:text-gold">
                    {row.c.code.replace('-', '–')}
                  </a>
                  <span className="text-ink-muted dark:text-parchment/60"> — {row.c.role}</span>
                </span>
              </li>
            ) : (
              <li key={row.term.id} className="flex gap-4 p-3 text-sm">
                <span className="w-32 shrink-0 font-display font-semibold text-gold">{row.term.established}</span>
                <span>
                  <a href={row.term.uri} rel="noopener" className="font-semibold hover:text-gold">
                    {row.term.label}
                  </a>
                  <span className="text-ink-muted dark:text-parchment/60">
                    {' '}
                    — glossary:{' '}
                    {row.glossary.map((g, i) => (
                      <span key={g}>
                        {i > 0 && ', '}
                        <Link href={`/glossary/${g}`} className="underline decoration-dotted hover:text-gold">
                          {termName.get(g) ?? g}
                        </Link>
                      </span>
                    ))}
                  </span>
                </span>
              </li>
            ),
          )}
        </ol>
      </section>

      <div className="ref-prose">
        <h2 id="series-records">How the Library catalogues each series</h2>
        <p>
          The same file holds records for works as well as people. A name-title record fixes the
          title a work is catalogued under — almost always its Japanese title in the Library&rsquo;s
          romanization, after the creator&rsquo;s name: <em>Miura, Kentarō. Beruseruku</em> — and
          usually a second record for the English translation. {locWorks.length} of our{' '}
          {series.length} series are matched, and each series page shows its records. For most,
          the Library has catalogued only the English edition; {withOriginal} also have a record
          for the Japanese original.
        </p>
        <p>
          A record is accepted only when its name part is, letter for letter, the heading already
          matched to one of the series&rsquo; creators above, and when its title or a title the
          Library lists beside it equals one of ours. Equality, not resemblance: spin-offs, fan
          books and art books share most of a title with the series and are left out, and so are
          the collections and publishers&rsquo; reissue lines that list a series among their
          variants. An English edition is sometimes filed under its American publisher rather
          than as a translation — <em>Kubo, Tite. Bleach (VIZ Media)</em> — and is taken as one;
          a Japanese publisher in brackets marks a reissue and is not. Snapshot taken {LOC_WORKS_RETRIEVED} by <code>scripts/import-loc-works.ts</code>.
        </p>
        <p>
          A catalogue heading is a title, so it can be shelved like one. Filed by the
          Library&rsquo;s heading instead of the title this reference uses, {sameShelf} of the{' '}
          {locWorks.length} series would stay on the same shelf; the others would move, and each
          series page says where.
        </p>
        <p>
          The file also keeps headings for fictional characters — <em>Tsukino, Usagi
          (Fictitious character)</em> — so that books about them file together. We looked for one
          for every name our own series pages mention and every character Wikidata lists for them,
          and accepted a heading only when the
          sources its cataloguer cited name the series. Where a character shares the series&rsquo;
          name, the sources must name its creator too, which is what keeps Disney&rsquo;s Pluto off
          Urasawa&rsquo;s <em>Pluto</em> and Marvel&rsquo;s Phoenix off Tezuka&rsquo;s. The yield is
          small: {characterCount} characters across {characterSeries} series. Snapshot taken{' '}
          {LOC_CHARACTERS_RETRIEVED} by <code>scripts/import-loc-characters.ts</code>.
        </p>
        <p>
          The magazines our series ran in are filed too, though rarely as magazines. Of the{' '}
          {magazineEntries} magazines in our glossary with any record, only {withMagazineRecord}{' '}
          have one for the magazine itself; for the rest the Library files the paperback line —{' '}
          <em>Shōnen Sandē komikkusu</em>, <em>Afternoon KC</em> — because the paperbacks are what
          American libraries buy. Each record shows when it was made, by which library, and the
          book the cataloguer had in hand, which is often one of our series:{' '}
          {magazineSeriesLinks} of the {magazineRecordCount} records were made from one. Picked one by
          one and read {LOC_MAGAZINES_RETRIEVED} by <code>scripts/import-loc-magazines.ts</code>.
        </p>

      </div>

      <section className="mb-10" aria-labelledby="when-libraries-met-manga">
        <div className="ref-prose">
          <h2 id="when-libraries-met-manga">When American libraries met manga</h2>
          <p>
            Every record in the Library&rsquo;s file keeps its own history, beginning with the day a
            cataloguer made it and the library that did. Read across this reference&rsquo;s creators,
            those dates show when each first needed a record — which is to say, when a library in
            the United States first catalogued one of their books.
          </p>
          <p>
            The earliest is {firstDated?.a.heading.replace(/,\s*[\d-]+$/, '')}, on{' '}
            {firstDated && formatDay(firstDated.d.created)}, by {firstDated && libraryName(firstDated.d)}.
            Before 2004 the Library made {share(early)}% of these records itself, mostly for books in
            Japanese bought for its own collections. From 2004 it made {share(late)}%: the rest came
            from public and university libraries and, above all, from the vendors that catalogue
            books for school and public libraries as they sell them — the trace, in the catalogue, of
            translated manga reaching American shelves.
          </p>
        </div>
        <div className="mt-5">
          <CatalogueYearsChart years={chartYears} />
        </div>
        <div className="ref-prose mt-6">
          <p>
            The English-edition series records tell the same story more sharply. Of the{' '}
            {englishTotal} on this site,{' '}
            {makers
              .slice(0, 2)
              .map((m) => `${m.count} were made by ${m.library === 'Library of Congress' ? 'the Library of Congress' : m.library}`)
              .join(' and ')}
            ; most were made years after the books came out, when a library needed one heading to
            gather a series&rsquo; volumes.
          </p>
          <p>
            One record was left out of the count. Naoko Takeuchi&rsquo;s was made in 1988 for a
            namesake — the author of a 1983 handbook on blood-transfusion testing, which the record
            still cites — and the creator of <em>Sailor Moon</em> was added to it later, so its date
            is not hers. The dates are read from the records&rsquo; own histories; snapshot taken{' '}
            {LOC_DATES_RETRIEVED} by <code>scripts/import-loc-dates.ts</code>.
          </p>
        </div>
      </section>

      <div className="ref-prose">
        <h2 id="smithsonian">Smithsonian Open Access</h2>
        <p>
          The Smithsonian, a U.S. federal trust, publishes millions of collection records and
          images under CC0. Catzye uses one corner of it: {objects.length} Edo-period Japanese
          pictures from two of its museums — {objects.length - prints} paintings in the Freer
          Gallery of Art, part of the National Museum of Asian Art, and {prints} woodblock prints
          at Cooper Hewitt, Smithsonian Design Museum. The selection is everything either museum
          tags as ukiyo-e, plus the work of the artists our notes discuss. They are shown in <Link href="/collections">Collections</Link>, in{' '}
          {COLLECTION_GROUPS.length} groups, and on the history guides, glossary entries and
          shelves those groups relate to.
        </p>
        <p>
          The records were read from the Smithsonian&rsquo;s bulk release rather than its search
          API, which needs a key. Titles, dates, media and the museums&rsquo; own texts — the
          Freer&rsquo;s wall labels, Cooper Hewitt&rsquo;s catalogue descriptions — are copied as
          published; images load from the Smithsonian&rsquo;s own image service and are not
          stored here. Snapshot taken {COLLECTION_RETRIEVED} by{' '}
          <code>scripts/import-smithsonian-collection.ts</code>.
        </p>
        <p>
          The same release carries the catalogue of the Smithsonian Libraries. From it we took{' '}
          {books.length} records one by one — every record that mentions manga was read, because the
          word alone also finds manganese and the Manga region of Niger: {printedBooks} picture
          books printed under the title <em>manga</em> in the Edo and Meiji periods, and the
          histories and exhibition catalogues of the medium; and, from a search of the
          Smithsonian&rsquo;s API for each of our creators by name, books by or about a single
          creator — those whose record gives the creator as author or subject, with namesakes (a
          painter, an architecture critic, a paleontologist) left out. They are listed on{' '}
          <Link href="/collections/books">Manga on the shelves</Link>. A record that names one of
          our creators, as author or subject, in the form the Library of Congress gives that
          creator&rsquo;s name is linked from the creator&rsquo;s page — {booksWithCreators} of
          them do. Two whose own title names a series are shown on that series&rsquo; page too:
          the catalogue of a Tezuka exhibition on <Link href="/wiki/series/buddha">Buddha</Link>, and
          Susan J. Napier&rsquo;s <em>Anime from Akira to Princess Mononoke</em> on{' '}
          <Link href="/wiki/series/akira">Akira</Link>; and a book whose title uses one of our
          glossary words — <Link href="/glossary/shojo">sh&#333;jo</Link>,{' '}
          <Link href="/glossary/yokai">y&#333;kai</Link>,{' '}
          <Link href="/glossary/mangaka">mangaka</Link> — is listed under that word. Titles are ours to tidy; everything else is
          as catalogued. Snapshot taken{' '}
          {LIBRARY_RETRIEVED} by <code>scripts/import-smithsonian-library.ts</code>.
        </p>
        <p>
          We also read every record of the National Museum of American History for manga, anime
          and their best-known titles. Most hits are electrical transformers; the rest are mostly
          Pokémon cards and toys, with a Hello Kitty camera, a Tamagotchi and two comics, none of
          them tied to a page here. Kept: {museumObjects.length} toys from 2010, filed under Asian
          Pacific American business, on the page for{' '}
          <Link href="/wiki/series/doraemon">Doraemon</Link>. Snapshot taken{' '}
          {SMITHSONIAN_OBJECTS_RETRIEVED} by <code>scripts/import-smithsonian-objects.ts</code>.
        </p>

        <h2 id="neh-grants">Grants from the National Endowment for the Humanities</h2>
        <p>
          The Endowment publishes a record of every grant it has made since 1965. We read every
          one whose title or description mentions manga, anime, Tezuka, Japanese comics or
          animation, Hokusai, ukiyo-e or woodblock prints — and, later, Japanese ghosts, film,
          theater and popular culture — and kept the {grants.length} that bear on
          a page here; museum storage and conservation surveys were left out. Federal money for
          manga itself is recent and small: {tezukaTotal} for a documentary on Osamu Tezuka, in
          two grants, and before that one fellowship, in {napierYear}, for a book on anime fans.
          Each grant appears on the page it bears on, with the Endowment&rsquo;s own description
          where it published one.
        </p>
        <ul>
          {grants.map((g) => (
            <li key={g.number}>
              {g.year} — <em>{g.title}</em>, {g.institution} ({dollarsFmt(g.amount)}; {g.number})
            </li>
          ))}
        </ul>
        <p>
          Snapshot taken {NEH_RETRIEVED} by <code>scripts/import-neh-grants.ts</code> from the
          Endowment&rsquo;s{' '}
          <a href={NEH_DATASET_URL} rel="noopener">
            decade files on data.gov
          </a>
          .
        </p>

        <h2 id="imls-grants">Awards from the Institute of Museum and Library Services</h2>
        <p>
          The Institute is the federal agency that funds America&rsquo;s libraries and museums.
          A full-text search of its awards for &ldquo;manga&rdquo; returns one:{' '}
          {dollarsFmt(mangaStudy.amount)} in {mangaStudy.fiscalYear} to {mangaStudy.institution} (
          {mangaStudy.logNumber}), for a three-year study, with Manga in Libraries, of why BIPOC
          teens read manga and how librarians can serve them. It appears on{' '}
          <Link href="/learn/where-to-read-manga-legally">Where to Read Manga Legally</Link>, which
          sends readers to their library, and on the glossary entry{' '}
          <Link href="/glossary/manga">manga</Link>. Searches for comics, graphic novels, Japanese
          art and woodblock prints found awards about comics in general, Iroquois art and modern
          printmaking — none tied to a page here, so none is shown. Snapshot taken{' '}
          {IMLS_RETRIEVED} by <code>scripts/import-imls-grants.ts</code> from the{' '}
          <a href={IMLS_DATASET_URL} rel="noopener">
            Institute&rsquo;s award records
          </a>
          .
        </p>

        <h2 id="federal-awards">Every federal award that names manga</h2>
        <p>
          USAspending.gov, the Treasury&rsquo;s record of federal spending, holds the
          government&rsquo;s grants and contracts. We searched it for manga, anime, mangaka, otaku, cosplay,
          Hokusai, ukiyo-e, Tezuka and a few titles, and read every award whose description uses
          one of those as a word. Its records start in 2008, so we searched the National Science
          Foundation&rsquo;s own award database too, which added Ian Condry&rsquo;s 2006 fieldwork
          grant, &ldquo;Global Anime.&rdquo; Most results do not mean comics — the &ldquo;MaNGA&rdquo; galaxy survey,
          manganese, a Colorado mountain pass — and {federal.length} do: {dollarsFmt(federalTotal)}{' '}
          from {federalAgencies} agencies, {Math.min(...federalYears)} to {Math.max(...federalYears)}. The search is not exhaustive: it
          missed the Endowment&rsquo;s $600,000 grant for the Tezuka documentary, whose record
          we found by its number, so there may be others.
        </p>
        <ul>
          {federal.map((a) => (
            <li key={a.id}>
              {a.date.slice(0, 4)} — {a.summary} · {a.recipient}, from the {a.agency.replace(/ \(.*\)$/, '')} (
              {dollarsFmt(a.amount)}; <a href={a.url} rel="noopener">{a.piid}</a>)
            </li>
          ))}
        </ul>
        <p>
          NASA&rsquo;s purchase of science manga appears on the glossary entry{' '}
          <Link href="/glossary/educational-manga">educational manga</Link>, which notes that
          government bodies use manga to explain things. Beside it is the manga NASA published
          itself, <em>Raindrop Tales: GPM Meets Mizu-Chan</em> (2016), described from NASA&rsquo;s
          own pages by <code>scripts/import-nasa-manga.ts</code>, which checks every fact we state
          against the words on those pages. Nothing ties that comic to the purchase, and we do not
          suggest it. Of the other awards, the Tezuka documentary and the Queens
          College study appear on their pages through their own agencies&rsquo; data. The rest —
          a Navy contract recorded only as &ldquo;Manga project,&rdquo; State Department money for
          a manga contest in Okinawa, and three arts grants — touch no page here. Snapshot taken{' '}
          {FEDERAL_RETRIEVED} by <code>scripts/import-federal-awards.ts</code> from{' '}
          <a href={USASPENDING_URL} rel="noopener">
            USAspending.gov
          </a>
          .
        </p>

        <h2 id="restored-copyrights">Copyrights restored in 1996</h2>
        <p>
          The Uruguay Round Agreements Act gave back U.S. copyright, from 1996, to foreign works
          that had fallen into the public domain here. Owners who meant to enforce it against
          people already using a work filed a Notice of Intent to Enforce, and the Copyright
          Office printed the lists in the Federal Register, owner by owner. We searched those
          lists for the title of every series here and for Japanese studios and publishers. Tezuka
          Productions filed for <em>Tetsuwan atom</em> (1952–1968) — the years of the manga — and
          <em> Janguru taitei</em>; Mushi Productions, separately, for their 1960s television
          series; Toei Animation for {uraa.find((n) => n.owner.startsWith('Toei'))?.titles.length}{' '}
          <em>Dragon Ball</em> titles; Toho and its partners for films of <em>Phoenix</em>,{' '}
          <em>Touch</em> and <em>Lupin III</em>. Each notice appears on its series page, and the
          Tezuka notices on <Link href="/wiki/creator/osamu-tezuka">Tezuka&rsquo;s</Link>.
          Mitsuteru Yokoyama filed in his own name for <em>Tetsujin niju hachi go</em>; he has no
          page here. A notice names a title and an owner, not an edition or an episode, and we
          say no more than it does. Snapshot taken {URAA_RETRIEVED} by{' '}
          <code>scripts/import-uraa-notices.ts</code>, which checks each title is printed under its
          owner.
        </p>

        <h2 id="education-research">Education research</h2>
        <p>
          ERIC, the Department of Education&rsquo;s index of education research, holds 29 records
          with &ldquo;manga&rdquo; in the title and 26 more for anime, otaku, cosplay, scanlation
          and &ldquo;Japanese comics.&rdquo; We read every abstract and placed {ericPlaced}{' '}
          studies beside the guides they bear on — an eye-tracking study of manga reading on{' '}
          <Link href="/learn/how-to-read-manga-right-to-left">reading right to left</Link>, studies
          of teaching chemistry, biochemistry and history with manga on{' '}
          <Link href="/glossary/educational-manga">educational manga</Link>, and surveys of how
          libraries collect it on{' '}
          <Link href="/learn/where-to-read-manga-legally">Where to Read Manga Legally</Link>. Michael
          Bitz&rsquo;s book <em>Manga High</em> (2009), a four-year study of Manhattan high-school
          students making their own manga, touches no page here and is recorded only in the data;
          it shares its title with the documentary in the federal awards above, but neither record
          names the other. The one-sentence summaries are ours; the abstracts are not reproduced. Left
          out: Mangas Coloradas, the Apache leader; a school in Donon Manga, Chad; and papers on
          language pragmatics and fan motivation that touch no page here. Snapshot taken{' '}
          {ERIC_RETRIEVED} by <code>scripts/import-eric-studies.ts</code>.
        </p>

        <h2 id="copyright-records">Copyright registrations</h2>
        <p>
          The Copyright Office&rsquo;s public records hold registrations and recorded documents —
          transfers, licences — for works American and foreign. Manga published abroad need not be registered to be protected, so most
          volumes never are, and what is there is what a rights holder chose to file. We searched
          creators&rsquo; names and series titles, read the results — a name search for one
          creator returns a paper on bacteriorhodopsin — and placed {copyright.length} records on{' '}
          {copyrightSeries} series pages. Among them: the 1980 <em>Gen of Hiroshima</em>, claimed
          by <Link href="/wiki/series/barefoot-gen">Barefoot Gen</Link>&rsquo;s creator and Project
          Gen; <Link href="/wiki/series/akira">Akira</Link> under a single serial number from 1988;
          seventeen registrations of <em>Tetsuwan atomu</em> made by Tezuka Productions on one day
          in December 1996; and ten numbered issues of <Link href="/wiki/series/parasyte">Parasyte</Link>{' '}
          registered by Kodansha in 2009, each with a Japanese publication date from 1990 to 1995. Titles and
          names are copied as recorded. Snapshot taken {COPYRIGHT_RETRIEVED} by{' '}
          <code>scripts/import-copyright-records.ts</code>.
        </p>

        <h2 id="congressional-record">In the Congressional Record</h2>
        <p>
          The Congressional Record, published on GovInfo, prints the debates of both houses. We
          searched it for &ldquo;manga&rdquo; and &ldquo;anime&rdquo; and read every hit. The manga
          hits are other words — La Manga, a place in New Mexico land bills; a surname; a Chamorro
          word — and most anime hits are tributes that mention a constituent&rsquo;s hobby or a
          school&rsquo;s anime club. One names a series: the
          House&rsquo;s debate of 17 November 2021 on censuring Representative Paul Gosar, in which a
          letter entered into the Record describes a video edited from the opening credits of{' '}
          <Link href="/wiki/series/attack-on-titan">Attack on Titan</Link>. We then searched for
          every distinctive series title. Nearly all hits are other things — Motorola&rsquo;s
          DragonBall microprocessor, a San Jose gala called the Dragon Ball, the everyday a slam dunk — but a 2006ldquo;slam dunka slam dunk — but a 2006rdquo; — but a 2006
          Senate tribute to a school in Mora, Minnesota, lists a{' '}
          <Link href="/wiki/series/yu-gi-oh">Yu-Gi-Oh</Link> card club among its after-school
          programs. Each appears on its series page with the Record&rsquo;s words, which the script
          checks against the text. Snapshot taken{' '}
          {CREC_RETRIEVED} by <code>scripts/import-congressional-record.ts</code>.
        </p>

        <h2 id="congressional-hearings">In congressional hearings</h2>
        <p>
          GovInfo also publishes the printed transcripts of congressional hearings. We searched them
          for every series title distinctive enough to search and read every hit; nearly all are
          other things — the phrase &ldquo;slam dunk&rdquo;, the word &ldquo;berserk&rdquo;. Two name
          a series. In a 2003 House hearing on the youth anti-drug media campaign, a member asked how
          long research on what children think stays current, by way of a seven-year-old at home who
          had moved from Pok&eacute;mon to <Link href="/wiki/series/yu-gi-oh">Yu-Gi-Oh</Link>. In a
          2016 hearing on children abducted abroad, a father whose children had been taken to Japan
          read them a letter that mentions their{' '}
          <Link href="/wiki/series/doraemon">Doraemon</Link> comics; we do not name him. The script
          checks each quotation, title, committee and serial number against the transcript.
          Snapshot taken {HEARINGS_RETRIEVED} by{' '}
          <code>scripts/import-congressional-hearings.ts</code>.
        </p>

        <h2 id="cpsc-recalls">In product-safety recalls</h2>
        <p>
          The Consumer Product Safety Commission publishes every recall it has announced since
          1990 through a keyless API. We searched all of them for every series&rsquo; English and
          romanized titles. Nearly every hit is something else of the same name — bleach the
          cleaner, monster trucks, a &ldquo;Kingdom&rdquo; bicycle chain. Two name our series: Team
          Work Trading of Los Angeles recalled children&rsquo;s metal pendants for high levels of
          lead in September 2009, naming symbols from{' '}
          <Link href="/wiki/series/bleach">Bleach</Link> and{' '}
          <Link href="/wiki/series/naruto">Naruto</Link>, and expanded the recall that November to
          pendants from those two, <Link href="/wiki/series/death-note">Death Note</Link> and{' '}
          <Link href="/wiki/series/one-piece">One Piece</Link>. Recalls of Pok&eacute;mon and Hello
          Kitty goods turned up too; we have no page for either. The recall notices do not say
          whether the goods were licensed. Snapshot taken {CPSC_RETRIEVED} by{' '}
          <code>scripts/import-cpsc-recalls.ts</code>.
        </p>

        <h2 id="royalty-proceedings">In cable-royalty proceedings</h2>
        <p>
          Cable systems that retransmit distant broadcast stations pay a statutory license fee, and
          the Library of Congress divides the money among the copyright owners; its orders are
          published in the Federal Register. We ran the Federal Register&rsquo;s full-text search for
          every series title and for anime and manga publishers and licensors. Most hits are other
          things of the same name — a shrimping vessel called Vagabond, flood-elevation tables, the
          macaque of the &ldquo;monkey selfie&rdquo; case. Two orders discuss{' '}
          <Link href="/wiki/series/dragon-ball">Dragon Ball</Link>: a 2001 order of the Librarian of
          Congress on the 1997 royalties, which recounts who held the syndication rights to Dragon
          Ball Z, and the Copyright Royalty Judges&rsquo; 2013 order on the 2000&ndash;2003
          royalties, which compares its Nielsen viewing figures with those of Pok&eacute;mon. The
          script reads both through GovInfo and checks each quotation, docket number and figure
          against the published text. Snapshot taken {ROYALTY_RETRIEVED} by{' '}
          <code>scripts/import-royalty-proceedings.ts</code>.
        </p>

        <h2 id="exhibition-notices">Exhibitions lent from abroad</h2>
        <p>
          Works lent from abroad for an exhibition in the United States are protected from seizure
          once the State Department has determined that they are culturally significant and that
          showing them is in the national interest, and has published the determination in the
          Federal Register. We searched the State Department&rsquo;s notices for manga, anime,
          ukiyo-e and the painters our collection groups name. Four name such an exhibition: three
          of Hokusai — at the Smithsonian&rsquo;s Sackler Gallery in 2006, and, in notices of 2023
          and 2025, from the British Museum at the Bowers Museum and at the Cleve Carney Museum of
          Art — shown with{' '}
          <Link href="/collections/hokusai">his pictures</Link>, and <em>Inventing Utamaro</em> at
          the Sackler in 2017, shown with{' '}
          <Link href="/collections/actors-and-beauties">the actors and beauties</Link>. The script
          reads each notice through GovInfo and checks the exhibition&rsquo;s title, venue and dates
          against it. Snapshot taken {EXHIBITIONS_RETRIEVED} by{' '}
          <code>scripts/import-exhibition-notices.ts</code>.
        </p>

        <h2 id="court-records">In the federal courts</h2>
        <p>
          GovInfo, the Government Publishing Office&rsquo;s library, publishes opinions and orders
          from the federal courts. Searching case titles for manga and anime publishers returns 29
          records — patent suits against streaming services, a dispute with a former law firm, and{' '}
          {courts.length} orders on Shueisha&rsquo;s requests for evidence in the Northern District
          of California: two citing the statute that lets parties to foreign proceedings seek
          evidence here, one authorizing &ldquo;foreign discovery,&rdquo; and one on a DMCA subpoena
          to Cloudflare. Those {courts.length} are on the{' '}
          <Link href="/learn/scanlation-how-it-works-and-why-it-is-contested">scanlation guide</Link>{' '}
          and the <Link href="/glossary/scanlation">scanlation entry</Link>, with the court&rsquo;s
          docket line quoted and a sentence of ours on the procedure. The docket lines do not name
          the sites concerned, and we do not either. Snapshot taken {COURT_RETRIEVED} by{' '}
          <code>scripts/import-court-records.ts</code>.
        </p>

        <h2 id="medical-research">Medical and scientific research</h2>
        <p>
          PubMed, the National Library of Medicine&rsquo;s index, holds 51 records with
          &ldquo;manga&rdquo; in the title. Most are not about comics — Changa Manga Forest in
          Pakistan, La Manga del Mar Menor, the &ldquo;Manga report&rdquo; on chiropractic. We
          read the rest, and later searches for anime, Pokémon, otaku and cosplay, for glossary terms, and
          for the cognitive study of comics, and placed{' '}
          {pubmed.length} journal articles where they bear: a count of
          smoking panels in <Link href="/wiki/series/one-piece">One Piece</Link>, a tuberculosis
          outbreak traced through a <Link href="/glossary/manga-cafe">manga café</Link>, disability
          in <Link href="/wiki/series/real">Real</Link>, brain scans of{' '}
          <Link href="/collections/hokusai">Hokusai&rsquo;s figures</Link> and of{' '}
          <Link href="/glossary/yonkoma">four-panel gags</Link>, substance use in shōnen and seinen,
          the automation of screentone, how manga lay out their{' '}
          <Link href="/glossary/panel">panels</Link>, and how readers take in{' '}
          <Link href="/glossary/speed-lines">speed lines</Link>. They share a panel with the ERIC studies. Letters and
          editorials were left out. The summaries are ours, with figures as the abstracts give
          them. Snapshot taken {PUBMED_RETRIEVED} by <code>scripts/import-pubmed-studies.ts</code>.
        </p>

        <h2 id="seattle-checkouts">Borrowed from the Seattle Public Library</h2>
        <p>
          The City of Seattle publishes how often every title in its public library was checked
          out, month by month, since April 2005 — the library&rsquo;s own books and discs, and the
          e-books and audiobooks it lends through its digital vendors. We counted, for each series,
          the books and e-books whose title names the series and whose creator is one of its
          creators: the catalogue gives creators in their Library of Congress form, which we
          already hold, and that test is what keeps Urasawa&rsquo;s <em>Monster</em> apart from
          every other book of that name. Discs and audiobooks are left out, and so are series with
          fewer than 50 checkouts. {seattle.length} series pass, with{' '}
          {seattleTotal.toLocaleString('en-US')} checkouts between them; the most borrowed are{' '}
          {seattle.slice(0, 3).map((s, i) => (
            <span key={s.slug}>
              {i > 0 && (i === 2 ? ' and ' : ', ')}
              <Link href={`/wiki/series/${s.slug}`}>{getWork(s.slug)?.title ?? s.slug}</Link> (
              {s.data.total.toLocaleString('en-US')})
            </span>
          ))}
          . One library is not the country, and a series the library catalogues under another
          title is undercounted. A creator with two or more counted series has them ranked side by
          side on the creator&rsquo;s page. Snapshot taken {SEATTLE_RETRIEVED} by{' '}
          <code>scripts/import-seattle-checkouts.ts</code>.
        </p>

        <h2 id="wikidata-awards">Awards, from Wikidata</h2>
        <p>
          Wikidata, the open knowledge base behind Wikipedia, records awards a manga received.
          We matched its manga items to our series by title and creator, as for characters, and
          kept only statements that cite a source: the unsourced ones include at least one
          nomination entered as a win. That leaves {wdAwardCount} awards on {wdAwards.length}{' '}
          series pages. People Wikidata lists as manga artists are matched to our creators by their English or
          Japanese name, which adds{' '}
          {wdCreatorAwardCount} awards and honours on {wdCreatorAwards.length} creator pages. Awards
          are linked to our glossary entries for the{' '}
          <Link href="/glossary/kodansha-manga-award">Kodansha</Link>,{' '}
          <Link href="/glossary/shogakukan-manga-award">Shogakukan</Link> and{' '}
          <Link href="/glossary/tezuka-osamu-cultural-prize">Tezuka</Link> prizes, which in turn
          list the winners — series and creators — we have pages for. Wikidata&rsquo;s coverage is partial, and the pages
          say so. Snapshot taken {WIKIDATA_AWARDS_RETRIEVED} by{' '}
          <code>scripts/import-wikidata-awards.ts</code>.
        </p>

        <h2 id="portraits">Portraits, from Wikimedia Commons</h2>
        <p>
          Where Wikidata gives a creator&rsquo;s photograph, matched by the same name rule as the
          awards, the creator page shows it, but only if Wikimedia Commons records a free
          licence for it: public domain, CC0, CC BY or CC BY-SA. That gives portraits on{' '}
          {portraitCount} creator pages. The image is loaded from Commons itself, and the caption
          names the photographer and the licence and links to the file&rsquo;s page there.
          Snapshot taken {PORTRAITS_RETRIEVED} by <code>scripts/import-wikidata-portraits.ts</code>.
        </p>

        <h2 id="what-is-not-here">What is not here</h2>
        <p>
          The Library&rsquo;s records say what a series is called and who made it, not what is in
          it, so nothing on a series page beyond its catalogue titles comes from them. The
          Smithsonian Libraries&rsquo; records describe books, not their contents, and nothing
          is quoted from them beyond titles, names and dates. No figure from either dataset
          was used to write a sentence of prose on this site.
        </p>
      </div>

      <section className="mt-12" aria-labelledby="matched">
        <h2 id="matched" className="chapter-title text-lg mb-4">
          <span>Every matched creator</span>
        </h2>
        <div className="overflow-x-auto manga-panel">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b-2 border-[rgb(var(--ink-line))]">
                <th className="p-2">Creator</th>
                <th className="p-2">LoC heading</th>
                <th className="p-2">Born</th>
                <th className="p-2">Matched by</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ a, c }) => (
                <tr key={a.slug} className="border-b border-line last:border-0 align-top">
                  <td className="p-2">
                    <Link href={`/wiki/creator/${c.slug}`} className="hover:text-gold">
                      {c.name}
                    </Link>
                  </td>
                  <td className="p-2">
                    <a href={a.uri} rel="noopener" className="hover:text-gold">
                      {a.heading}
                    </a>
                  </td>
                  <td className="p-2 whitespace-nowrap">{formatLocDate(a.birthDate) ?? '—'}</td>
                  <td className="p-2 text-ink-muted dark:text-parchment/60">{MATCH_LABEL[a.matchedBy]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {unmatched.length > 0 && (
          <p className="mt-4 text-sm text-ink-muted dark:text-parchment/60 leading-relaxed">
            Not matched: {unmatched.map((c) => c.name).join(', ')}.
          </p>
        )}
      </section>
    </div>
  );
}
