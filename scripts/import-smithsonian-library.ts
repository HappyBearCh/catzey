/**
 * Copy the Smithsonian Libraries' catalogue records for a hand-picked shelf of
 * books into data/smithsonian-library.json: Edo- and Meiji-period picture
 * books titled "manga", and the studies and exhibition catalogues on manga
 * the Libraries hold.
 *
 *   npx tsx scripts/import-smithsonian-library.ts          # fetch and write
 *   npx tsx scripts/import-smithsonian-library.ts --check  # fetch and report only
 *
 * Source: Smithsonian Open Access, unit "sil" (Smithsonian Libraries and
 * Archives) — the same keyless CC0 bulk release as
 * scripts/import-smithsonian-collection.ts. These are catalogue records, not
 * scans: the Libraries publish no open images of the books.
 *
 * Selection is by record id, below, and was made by reading every Libraries
 * record that says "manga" or files under Japanese comics or Japanese wit and
 * humor. A keyword alone also finds manganese, the Manga region of Niger and
 * the Douala Manga Bell family, so nothing is taken without being listed here.
 *
 * Series: a pick may name a series of ours, but only when the record's own
 * title names it; `series` maps each slug to the words of the catalogue title
 * that do, and the import fails if they are not there.
 *
 * Glossary: a book whose title, as given here, names one of our glossary
 * terms as a word (shōjo, yōkai, mangaka) is linked from that term's page —
 * every term but "manga" itself, which half the shelf would match.
 *
 * Creators: a record that names one of this site's creators — as author or as
 * subject — in the Library of Congress form this site already matched for them
 * (data/loc-authorities.json) is linked to that creator.
 */

import fs from 'fs';
import path from 'path';

const DATA = path.join(process.cwd(), 'data');
const OUT = path.join(DATA, 'smithsonian-library.json');
const CHECK = process.argv.includes('--check');
const BUCKET = 'https://smithsonian-open-access.s3-us-west-2.amazonaws.com/metadata/edan/sil';

type Kind = 'printed' | 'study';

/**
 * id → kind, with overrides where the record's own fields do not say it
 * cleanly. "date" for the printed books is the Libraries' own estimate,
 * written out; a record whose date field is a cataloguing placeholder is left
 * undated.
 */
const PICKS: Record<string, { kind: Kind; title?: string; by?: string; date?: string | null; creators?: string[]; series?: Record<string, string> }> = {
  // The word before comics: picture books printed under the title "manga".
  siris_sil_1073933: { kind: 'printed', title: 'Hokusai manga, volumes 2, 4, 5, 7, 9 and 12', by: 'Katsushika Hokusai', date: null },
  siris_sil_1073923: { kind: 'printed', title: 'Hokusai manga, volumes 4 and 5', by: 'Katsushika Hokusai', date: null },
  siris_sil_1073959: { kind: 'printed', title: 'Denshin kaishu Hokusai manga', by: 'Katsushika Hokusai', date: 'dated 1828 and 1878' },
  siris_sil_893300: { kind: 'printed', title: 'Denshin kaishu Hokusai manga', by: 'Katsushika Hokusai', date: 'dated 1828 and 1878' },
  siris_sil_892936: { kind: 'printed', title: 'Hokkei manga, first volume', by: 'Totoya Hokkei', date: 'between 1800 and 1850' },
  siris_sil_892897: { kind: 'printed', title: 'Kōrin manga', by: 'after Ogata Kōrin', date: 'after 1817' },
  siris_sil_892898: { kind: 'printed', title: 'Kōrin manga', by: 'after Ogata Kōrin', date: 'after 1817' },
  siris_sil_893964: { kind: 'printed', title: 'Kyōsai manga, first volume', by: 'Kawanabe Kyōsai', date: '1881' },
  // Histories of the medium.
  siris_sil_1172614: { kind: 'study', title: 'Comics and the Origins of Manga: A Revisionist History', by: 'Eike Exner' },
  siris_sil_1177166: { kind: 'study', title: 'Japan’s Manga Revolution: From Painted Scrolls to Comic Books, 1680–1920', by: 'Andreas Marks' },
  siris_sil_1178100: { kind: 'study', title: 'Manga: A New History of Japanese Comics' },
  siris_sil_1163827: { kind: 'study', title: 'Manga! Manga! The World of Japanese Comics', by: 'Frederik L. Schodt; foreword by Osamu Tezuka' },
  siris_sil_865526: { kind: 'study', title: 'Manga: Sixty Years of Japanese Comics', by: 'Paul Gravett' },
  siris_sil_869678: { kind: 'study', title: 'Manga from the Floating World: Comicbook Culture and the Kibyōshi of Edo Japan', by: 'Adam L. Kern' },
  siris_sil_859971: { kind: 'study', title: 'Crazy Pictures: The Beginnings of Manga in Japanese Art (Kyōga)' },
  siris_sil_838509: { kind: 'study', title: 'Reading Manga: Local and Global Perceptions of Japanese Comics', by: 'Jaqueline Berndt and Steffi Richter, eds.' },
  siris_sil_1021833: { kind: 'study', title: 'Manga and the Representation of Japanese History', by: 'Roman Rosenbaum, ed.' },
  siris_sil_1178094: { kind: 'study', title: 'International Perspectives on Shojo and Shojo Manga: The Influence of Girl Culture' },
  siris_sil_964750: { kind: 'study', title: 'Traditional Monster Imagery in Manga, Anime and Japanese Cinema', by: 'Zília Papp' },
  siris_sil_1042080: { kind: 'study', title: 'Mechademia', by: 'a journal of anime, manga and fan arts' },
  // Hokusai and the 1814 sketchbooks.
  siris_sil_830172: { kind: 'study', title: 'Hokusai, First Manga Master', by: 'Jocelyn Bouquillard and Christophe Marquet' },
  siris_sil_1077567: { kind: 'study', title: 'Hokusai’s Lost Manga', by: 'Sarah E. Thompson' },
  siris_sil_1029182: { kind: 'study', title: 'Hokusai manga: Nihon manga no genten', by: 'Shimizu Isao' },
  // Exhibitions.
  siris_sil_1145749: { kind: 'study', title: 'Manga: The Citi Exhibition', by: 'Nicole Coolidge Rousmaniere and Matsuba Ryoko, eds.' },
  siris_sil_1178248: { kind: 'study', title: 'Art of Manga', by: 'Nicole Coolidge Rousmaniere, with Deb Aoki and others' },
  siris_sil_847222: { kind: 'study', title: 'Manga no jidai — The Manga Age: From Tezuka Osamu to Evangelion' },
  siris_sil_843646: { kind: 'study', title: 'Shōjo manga no sekai ten', by: 'exhibition catalogue' },
  // Single creators.
  siris_sil_990857: { kind: 'study', title: 'God of Comics: Osamu Tezuka and the Creation of Post-World War II Manga', by: 'Natsu Onoda Power' },
  siris_sil_968616: { kind: 'study', title: 'Tezuka Osamu no Budda ten — Buddha: The Story in Manga and Art', by: 'exhibition catalogue', series: { buddha: 'Buddha : the story in manga' } },
  siris_sil_846343: { kind: 'study', title: 'Toriyama Akira no sekai — Akira Toriyama Exhibition', by: 'exhibition catalogue' },
  siris_sil_958735: { kind: 'study', title: 'Ō (oh!) Mizuki Shigeru ten', by: 'exhibition catalogue' },
  siris_sil_843824: { kind: 'study', title: 'Manga bakananoda: Akatsuka Fujio ten', by: 'exhibition catalogue' },
  siris_sil_1161051: { kind: 'study', title: 'Miyazakiworld: A Life in Art', by: 'Susan Napier' },
  siris_sil_854458: { kind: 'study', title: 'Anime from Akira to Princess Mononoke: Experiencing Contemporary Japanese Animation', by: 'Susan J. Napier', series: { akira: 'Anime from Akira' } },
  // More on single creators, found through the Smithsonian's search API by
  // each creator's name and kept where the record gives the creator as
  // author or subject. Left out: namesakes (a painter Chiba Tetsuya, an
  // architecture critic Ito Junji, a paleontologist Nakazawa Keiji) and
  // general books that only mention a creator.
  siris_sil_851710: { kind: 'study', title: 'Tezuka Osamu zenshi: sono sugao to gyōseki', by: 'Osamu Tezuka, with Tezuka Productions and Akita Shoten' },
  siris_sil_451696: { kind: 'study', title: 'Tezuka Osamu ten — Osamu Tezuka', by: 'exhibition catalogue, National Museum of Modern Art, Tokyo' },
  siris_sil_846292: { kind: 'study', title: 'Tezuka Osamu kako to mirai no imēji ten', by: 'exhibition catalogue' },
  siris_sil_848959: { kind: 'study', title: 'Tezuka Osamu: Boku wa mangaka', by: 'Osamu Tezuka' },
  siris_sil_854304: { kind: 'study', title: 'Tezuka Osamu no kimyō na shiryō', by: 'Noguchi Fumio' },
  siris_sil_913075: { kind: 'study', title: 'Bokura ga aishita Tezuka Osamu', by: 'Nikaidō Reito' },
  siris_sil_1170796: { kind: 'study', title: 'Starting Point: 1979–1996', by: 'Hayao Miyazaki; translated by Beth Cary and Frederik L. Schodt' },
  siris_sil_1170797: { kind: 'study', title: 'Turning Point: 1997–2008', by: 'Hayao Miyazaki; translated by Beth Cary and Frederik L. Schodt' },
  siris_sil_1171225: { kind: 'study', title: 'Studio Ghibli: The Films of Hayao Miyazaki & Isao Takahata', by: 'Colin Odell and Michelle Le Blanc' },
  siris_sil_1048090: { kind: 'study', title: 'Miyazaki Hayao ron: kamigami to kodomotachi no monogatari', by: 'Sugita Shunsuke' },
  siris_sil_844282: { kind: 'study', title: 'Mizuki Shigeru to sekai no yōkai ten', by: 'exhibition catalogue' },
  siris_sil_868730: { kind: 'study', title: 'Mizuki Shigeru no Nihon yōkai meguri', by: 'Shigeru Mizuki' },
  siris_sil_848161: { kind: 'study', title: 'Mizuki Shigeru to Nihon no yōkai', by: 'exhibition catalogue' },
  // Catalogued under his own name, Fujimoto Hiroshi (1933–1996).
  siris_sil_1017528: { kind: 'study', title: 'Fujiko F. Fujio no sekai', by: 'exhibition catalogue', creators: ['fujiko-f-fujio'] },
  siris_sil_1168532: { kind: 'study', title: 'Giga Town: The Guide to Manga Iconography!', by: 'Fumiyo Kouno; translated by Ko Ransom' },
  // Before the postwar boom.
  siris_sil_560888: { kind: 'study', title: 'The Four Immigrants Manga: A Japanese Experience in San Francisco, 1904–1924', by: 'Henry (Yoshitaka) Kiyama; translated by Frederik L. Schodt' },
  siris_sil_877742: { kind: 'study', title: 'Kitazawa Rakuten', by: 'exhibition catalogue' },
  siris_sil_846904: { kind: 'study', title: 'Okamoto Ippei ten: gendai manga no paionia', by: 'exhibition catalogue' },
  siris_sil_850877: { kind: 'study', title: 'Zusetsu manga no rekishi', by: 'Shimizu Isao' },
  siris_sil_892284: { kind: 'study', title: 'Edo mangabon no sekai', by: 'Yumoto Kōichi, ed.' },
};

type Field = { label: string; content: string };
interface EdanRecord {
  content: {
    freetext?: Record<string, Field[]>;
    descriptiveNonRepeating: { record_ID: string; record_link?: string; title?: { content: string } };
  };
}

export interface LibraryBook {
  id: string;
  kind: Kind;
  title: string;
  by: string | null;
  /** A year, or the Libraries' own estimate written out; null when undated. */
  date: string | null;
  /** The catalogue record as the Libraries print it. */
  catalogueTitle: string;
  link: string;
  /** This site's creators the record names, as author or as subject. */
  creators: string[];
  /** This site's series the record's title names. */
  series: string[];
  /** This site's glossary terms the title names as a word. */
  glossary: string[];
}

const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&amp;/g, '&')
    .trim();

/** "Tezuka, Osamu, 1928-1989" and "Tezuka, Osamu 1928-1989 Criticism…" → "tezukaosamu…". */
const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

async function fetchShard(hex: string): Promise<string> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`${BUCKET}/${hex}.txt`);
      if (res.ok) return await res.text();
    } catch {
      // dropped connection; retried
    }
    await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
  }
  throw new Error(`Smithsonian bucket failed for sil/${hex}`);
}

async function main() {
  const authorities = (
    JSON.parse(fs.readFileSync(path.join(DATA, 'loc-authorities.json'), 'utf8')).authorities as { slug: string; heading: string }[]
  ).map((a) => ({ slug: a.slug, key: fold(a.heading.replace(/,?\s*[\d?]{4}-.*$/, '').replace(/\s*\([^)]*\)/g, '')) }));

  const wordFold = (s: string) => ` ${s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `;
  const terms = (
    JSON.parse(fs.readFileSync(path.join(DATA, 'glossary.json'), 'utf8')) as { slug: string; term: string }[]
  )
    .filter((t) => t.slug !== 'manga' && t.term.length >= 4)
    .map((t) => ({ slug: t.slug, key: wordFold(t.term) }));

  const found = new Map<string, LibraryBook>();
  const shards = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, '0'));
  for (let i = 0; i < shards.length; i += 16) {
    const texts = await Promise.all(shards.slice(i, i + 16).map(fetchShard));
    for (const text of texts) {
      for (const line of text.split('\n')) {
        const m = line.match(/"record_ID":"(siris_sil_\d+)"/);
        if (!m || !PICKS[m[1]]) continue;
        const r = JSON.parse(line) as EdanRecord;
        const d = r.content.descriptiveNonRepeating;
        const ft = r.content.freetext ?? {};
        const pick = PICKS[d.record_ID];
        const names = (ft.name ?? []).map((n) => fold(decode(n.content)));
        // A heading matches a name that starts with it and then ends or runs into dates
        // or a subject subdivision — never into more of a longer name.
        const creators = authorities
          .filter((a) => a.key.length >= 6 && names.some((n) => n.startsWith(a.key) && !/^[a-z]{1,3}$/.test(n.slice(a.key.length, a.key.length + 3)) && (n.length === a.key.length || /^\d/.test(n.slice(a.key.length)) || /^(criticism|exhibitions|biography|interviews|themes)/.test(n.slice(a.key.length)))))
          .map((a) => a.slug);
        const year = (ft.date ?? []).map((x) => x.content.match(/\b(1[89]\d\d|20\d\d)\b/)?.[1]).find(Boolean) ?? null;
        found.set(d.record_ID, {
          id: d.record_ID,
          kind: pick.kind,
          title: pick.title ?? decode(d.title?.content ?? '').replace(/\s*\/.*$/, ''),
          by: pick.by ?? null,
          date: pick.date !== undefined ? pick.date : year,
          catalogueTitle: decode(d.title?.content ?? ''),
          link: d.record_link ?? `https://siris-libraries.si.edu/ipac20/ipac.jsp?uri=full=3100001~!${d.record_ID.replace('siris_sil_', '')}~!0`,
          creators: [...new Set([...creators, ...(pick.creators ?? [])])],
          series: Object.keys(pick.series ?? {}),
          glossary: [],
        });
        for (const [slug, words] of Object.entries(pick.series ?? {}))
          if (!decode(d.title?.content ?? '').includes(words)) throw new Error(`${d.record_ID}: title does not name ${slug}`);
      }
    }
  }

  for (const b of found.values()) b.glossary = terms.filter((t) => wordFold(b.title).includes(t.key)).map((t) => t.slug);

  const missing = Object.keys(PICKS).filter((id) => !found.has(id));
  const order = Object.keys(PICKS);
  const books = [...found.values()].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  for (const b of books) console.log(`${b.kind.padEnd(8)} ${(b.date ?? '—').padEnd(22)} ${b.title.slice(0, 60).padEnd(60)} ${b.creators.join(',')}`);
  console.log(`${books.length} of ${order.length} records found; missing: ${missing.join(', ') || 'none'}`);

  if (!CHECK) {
    const payload = {
      source: 'Smithsonian Open Access — Smithsonian Libraries and Archives catalogue records',
      licence: 'CC0',
      retrieved: new Date().toISOString().slice(0, 10),
      books,
    };
    fs.writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`);
    console.log(`Wrote ${path.relative(process.cwd(), OUT)}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
