/**
 * Studies of manga in ERIC, the U.S. Department of Education's research
 * index, written to data/eric-studies.json.
 *
 *   npx tsx scripts/import-eric-studies.ts          # fetch and write
 *   npx tsx scripts/import-eric-studies.ts --check  # fetch and report only
 *
 * Source: ERIC (Education Resources Information Center), run by the
 * Institute of Education Sciences; keyless API at api.ies.ed.gov/eric.
 *
 * ERIC was searched for "manga" in titles (29 records), then for anime,
 * otaku, cosplay, scanlation and "Japanese comics" (26), and each abstract
 * read. Kept: studies of reading, teaching with or collecting manga that
 * bear on a page here. Left out: the Apache chief Mangas Coloradas, a
 * school in Donon Manga, and pieces on Japanese-language pragmatics and
 * fan motivation that touch no page.
 *
 * `summary` is ours, one sentence written from the abstract; ERIC's
 * abstracts are not reproduced. The script checks each record's title
 * against `expect` so a changed id cannot slip another paper in.
 */

import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'data', 'eric-studies.json');
const CHECK = process.argv.includes('--check');

type Link = { kind: 'learn' | 'glossary' | 'series' | 'creator'; slug: string };

const PICKS: Record<string, { expect: string; summary: string; links: Link[] }> = {
  EJ1377051: {
    expect: 'Consistency and Stability of Gaze Behavior When Reading Manga',
    summary: 'Two eye-tracking experiments find that a reader’s eye movements over manga are consistent from one work to another and stable over time.',
    links: [{ kind: 'learn', slug: 'how-to-read-manga-right-to-left' }],
  },
  EJ1175949: {
    expect: 'Presenting Safety Topics Using a Graphic Novel',
    summary: 'University students in Japan, Taiwan and Thailand spotted more laboratory hazards in a photograph after reading a manga about fires and explosions.',
    links: [{ kind: 'glossary', slug: 'educational-manga' }],
  },
  EJ598027: {
    expect: 'Learning Biochemistry through Manga',
    summary: 'A lecturer illustrated biochemistry classes with manga panels and found students remembered more of what they had learned.',
    links: [{ kind: 'glossary', slug: 'educational-manga' }],
  },
  EJ1281888: {
    expect: 'Analysis of Popular Educational Manga on World War II for Students in Japan',
    summary: 'Reads three educational manga for Japanese schoolchildren on the Second World War, asking whose perspectives they give and whose they leave out, in their treatment of Nanjing and the U.S. attacks on Japan.',
    links: [
      { kind: 'glossary', slug: 'educational-manga' },
      { kind: 'learn', slug: 'manga-about-war-and-the-atomic-bomb' },
    ],
  },
  EJ665983: {
    expect: 'Literacy: Popular Culture and the Reading Habits of Japanese College Students',
    summary: 'A survey of 297 Japanese college students describes the skills manga reading takes and finds many manga readers to be motivated, strategic readers.',
    links: [{ kind: 'learn', slug: 'how-to-start-reading-manga' }],
  },
  EJ728323: {
    expect: 'Reading Manga: Patterns of Personal Literacies among Adolescents',
    summary: 'Adolescents teach themselves to read manga outside the classroom, and belonging to a community of readers is how they learn.',
    links: [{ kind: 'learn', slug: 'how-to-start-reading-manga' }],
  },
  EJ749398: {
    expect: 'Understanding the Manga Hype',
    summary: 'An introduction to manga for American teachers — what the word does and does not cover — and why its words-and-pictures reading deserves their attention.',
    links: [{ kind: 'learn', slug: 'what-is-manga' }],
  },
  EJ903309: {
    expect: 'Japanese Manga in Translation and American Graphic Novels',
    summary: 'A survey of 44 U.S. university libraries finds translated manga collected at a consistently lower rate than American graphic novels.',
    links: [{ kind: 'learn', slug: 'where-to-read-manga-legally' }],
  },
  EJ1339496: {
    expect: 'Manga Collection Development',
    summary: 'A school librarian’s guide to starting a manga collection: what manga is, how it connects to literacy, programming, and titles by age group.',
    links: [{ kind: 'learn', slug: 'where-to-read-manga-legally' }],
  },
  ED463675: {
    expect: 'Strategy and Style in English and French Translations of Japanese Comic Books',
    summary: 'Comparing English and French versions of the same Japanese comics, finds the American translators naturalized them — changing names, adding American references, giving characters stereotyped dialects.',
    links: [
      { kind: 'learn', slug: 'manga-lettering-and-translation-choices' },
      { kind: 'learn', slug: 'manga-in-france' },
    ],
  },
  EJ1204934: {
    expect: 'Fan Translation of Games, Anime, and Fanfiction',
    summary: 'Follows three fan translators — of games, of anime as fansubs, of fan fiction — to see how translating for a fandom teaches them languages and online collaboration.',
    links: [
      { kind: 'glossary', slug: 'scanlation' },
      { kind: 'learn', slug: 'scanlation-how-it-works-and-why-it-is-contested' },
    ],
  },
  EJ1455726: {
    expect: 'Attack on Titan Anime Memes',
    summary: 'Interviews with ten young adults about Attack on Titan memes find that the memes normalize sexualization, violence and struggles such as suicidal thoughts, and travel beyond the fans who make them.',
    links: [{ kind: 'series', slug: 'attack-on-titan' }],
  },
  EJ705709: {
    expect: 'A Layman',
    summary: 'A short glossary of manga and anime terms for librarians new to the form.',
    links: [{ kind: 'learn', slug: 'manga-fandom-vocabulary' }],
  },
  EJ1320015: {
    expect: 'Cosplay as a Remixed Literacy Practice',
    summary: 'Three cosplayers in the Arab world describe designing costumes as a way to express several identities while keeping to family and cultural principles.',
    links: [{ kind: 'glossary', slug: 'cosplay' }],
  },
  // A search by glossary term: kamishibai, webtoon, scanlation, cosplay.
  EJ664289: {
    expect: 'Kamishibai: A Vehicle to Multiple Literacies',
    summary: 'The author and a fellow history teacher had students make kamishibai storyboards for a unit on ancient Egypt, combining textbook reading, web research, art and oral presentation.',
    links: [{ kind: 'glossary', slug: 'kamishibai' }],
  },
  EJ1277635: {
    expect: 'A Case-Study on the Kamishibai in Kindergarten',
    summary: 'One kindergarten teacher brought in a kamishibai, and it spread to the whole school; interviews and observation trace how colleagues reinterpreted it along the way.',
    links: [{ kind: 'glossary', slug: 'kamishibai' }],
  },
  EJ1296610: {
    expect: 'The Webtoon Reader Discussion Forum as Mediascape',
    summary: 'Young readers around the world, commenting in a Webtoon discussion forum, built a cross-cultural community around care — standing up for others and raising questions of social justice.',
    links: [
      { kind: 'glossary', slug: 'webtoon' },
      { kind: 'learn', slug: 'how-webtoons-differ-from-manga' },
    ],
  },
  EJ1143353: {
    expect: 'Online Fan Practices and CALL',
    summary: 'A review of research on online fan practices in language learning — fan fiction, and fan subtitling and scanlation by individuals and teams — and on bringing them into the classroom.',
    links: [
      { kind: 'glossary', slug: 'scanlation' },
      { kind: 'learn', slug: 'scanlation-how-it-works-and-why-it-is-contested' },
    ],
  },
  EJ1201226: {
    expect: 'Connected Learning Ecologies as an Emerging Opportunity through Cosplay',
    summary: 'Two case studies of cosplayers show how caring mentors, a hard first challenge and the economic opportunities of cosplay linked a hobby to learning and careers outside school.',
    links: [{ kind: 'glossary', slug: 'cosplay' }],
  },
  EJ1244807: {
    expect: 'Transcendental Monsters, Animism and the Critique of Hyperobjects',
    summary: 'A philosophical essay that reads Japan’s yokai and yūrei, and Inoue Enryō’s Meiji-era defence of reason against them, as a guide for environmental education facing the climate crisis.',
    links: [
      { kind: 'glossary', slug: 'yokai' },
      { kind: 'glossary', slug: 'yurei' },
    ],
  },
  EJ1478131: {
    expect: 'The Cross-Cultural Interplay of Visual Attention and Artistic Design in Comics',
    summary: 'Eye tracking finds that on comics pages shown from outside, American readers look longer at the main figure and Japanese readers more at the background; on pages drawn from a character’s point of view, Japanese readers look at the main figure more than American readers do.',
    links: [{ kind: 'glossary', slug: 'panel' }],
  },
  EJ1500155: {
    expect: 'Tracing "My Hero Academia" Fandom Composing Practices',
    summary: 'Three seventh-graders who wrote My Hero Academia fan fiction carried its habits — building character decks, re-pairing couples, writing together — into a class superhero story.',
    links: [{ kind: 'series', slug: 'my-hero-academia' }],
  },
  EJ1252057: {
    expect: 'Fluid Mechanics Education Using Japanese Anime',
    summary: 'Physics instructors use scenes from Miyazaki’s Castle in the Sky to teach fluid mechanics to students raised on visual pop culture.',
    links: [{ kind: 'creator', slug: 'hayao-miyazaki' }],
  },
  ED525756: {
    expect: 'Manga High: Literacy, Identity, and Coming of Age in an Urban High School',
    summary: 'A four-year study of students at a Manhattan high school who wrote, drew and published their own manga.',
    links: [],
  },
};

export interface EricStudy {
  id: string;
  title: string;
  authors: string[];
  year: number;
  source: string;
  peerReviewed: boolean;
  summary: string;
  url: string;
  links: Link[];
}

const unescape = (s: string) => s.replace(/&quot;/g, '"').replace(/&apos;/g, '’').replace(/&amp;/g, '&');

async function main() {
  const ids = Object.keys(PICKS);
  const url = new URL('https://api.ies.ed.gov/eric/');
  url.searchParams.set('search', ids.map((i) => `id:${i}`).join(' OR '));
  url.searchParams.set('format', 'json');
  url.searchParams.set('rows', String(ids.length + 5));
  url.searchParams.set('fields', 'id,title,author,publicationdateyear,source,peerreviewed');
  const res = await fetch(url, { headers: { 'User-Agent': 'catzye-data-import/1.0' } });
  if (!res.ok) throw new Error(`ERIC answered ${res.status}`);
  const docs: { id: string; title: string; author?: string[]; publicationdateyear: number; source?: string; peerreviewed: string }[] =
    (await res.json()).response.docs;

  const out: EricStudy[] = [];
  for (const id of ids) {
    const d = docs.find((x) => x.id === id);
    if (!d) throw new Error(`${id}: not returned by ERIC`);
    const title = unescape(d.title).replace(/\.$/, '');
    if (!title.includes(PICKS[id].expect)) throw new Error(`${id}: title is now "${title}"`);
    out.push({
      id,
      title,
      authors: (d.author ?? []).map(unescape),
      year: d.publicationdateyear,
      source: unescape(d.source ?? ''),
      peerReviewed: d.peerreviewed === 'T',
      summary: PICKS[id].summary,
      url: `https://eric.ed.gov/?id=${id}`,
      links: PICKS[id].links,
    });
    console.log(`${id} ${d.publicationdateyear} ${d.peerreviewed === 'T' ? 'peer-reviewed' : '             '} ${title.slice(0, 70)}`);
  }
  out.sort((a, b) => b.year - a.year);
  if (CHECK) return;
  const doc = {
    source: 'ERIC, Institute of Education Sciences, U.S. Department of Education',
    retrieved: new Date().toISOString().slice(0, 10),
    studies: out,
  };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
