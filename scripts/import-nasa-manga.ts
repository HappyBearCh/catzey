/**
 * NASA's own manga, from NASA's pages, written to data/nasa-manga.json.
 *
 *   npx tsx scripts/import-nasa-manga.ts          # fetch, check and write
 *   npx tsx scripts/import-nasa-manga.ts --check  # fetch and check only
 *
 * Source: nasa.gov and gpm.nasa.gov, public; works of the U.S. government.
 *
 * The record here is short and written by us, so every fact in it is listed
 * with the words that state it on a NASA page, and the script fails if any
 * of them is no longer there. It is an entry for the glossary's "educational
 * manga", which says government bodies use manga to explain things: here a
 * U.S. agency did, and said why.
 */

import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'data', 'nasa-manga.json');
const CHECK = process.argv.includes('--check');

const PAGES = {
  comic: 'https://gpm.nasa.gov/education/comics',
  makingOf: 'https://gpm.nasa.gov/education/node/304',
  feature: 'https://www.nasa.gov/technology/gpm-making-science-fun-for-kids-through-comics/',
};

const ENTRY = {
  title: 'Raindrop Tales: GPM Meets Mizu-Chan',
  published: '2016-01-27',
  mission: 'Global Precipitation Measurement (GPM)',
  partner: 'Japan Aerospace Exploration Agency (JAXA)',
  writers: ['Kristen Weaver', 'Ellen Gray'],
  artist: 'Aja Moore',
  characters: [
    { name: 'GPM', designer: 'Yuki Kiriga', note: 'a personification of the satellite' },
    { name: 'Mizu-chan', designer: 'Sabrynne Buchholz, then 14', note: 'a personification of water' },
  ],
  why: 'The style was chosen because the mission is a collaboration with JAXA, Japan’s space agency.',
  url: PAGES.comic,
  links: [{ kind: 'glossary' as const, slug: 'educational-manga' }],
};

/** Each fact above, and the words on a NASA page that state it. */
const EVIDENCE: [keyof typeof PAGES, string][] = [
  ['comic', 'Raindrop Tales: GPM Meets Mizu-Chan'],
  ['comic', 'collaboration between NASA and JAXA, the Japan Aerospace Exploration Agency'],
  ['comic', 'The Japanese anime / manga style of art was chosen because the mission is a collaboration'],
  ['comic', '"GPM" by Yuki Kiriga'],
  ['comic', '"Mizu-Chan" by Sabrynne Buchholz'],
  ['feature', '"datePublished":"2016-01-27'],
  ['feature', 'Kristen Weaver and science writer Ellen Gray'],
  ['feature', 'Buchholz, then age 14'],
  ['feature', 'personification of the Earth-observing satellite, GPM'],
  ['feature', 'who personifies water and precipitation'],
  ['makingOf', 'illustrator Aja Moore'],
  ['makingOf', 'Aja agreed to take on the project'],
];

const plain = (html: string) =>
  html
    .replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;|&#8220;|&#8221;|&ldquo;|&rdquo;|[“”]/g, '"')
    .replace(/&#0?39;|&#8217;|&rsquo;/g, '’')
    .replace(/&amp;|&#038;/g, '&')
    .replace(/\s+/g, ' ');

async function main() {
  const text: Record<string, string> = {};
  for (const [k, url] of Object.entries(PAGES)) {
    const res = await fetch(url, { headers: { 'User-Agent': 'catzye-data-import/1.0' } });
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    // The feature's publication date is in its JSON-LD, which `plain` keeps.
    text[k] = plain(await res.text());
  }
  const missing = EVIDENCE.filter(([k, words]) => !text[k].includes(words.replace(/'/g, '’')));
  for (const [k, words] of EVIDENCE) console.log(`${missing.some((m) => m[1] === words) ? '✗' : '✓'} ${k}: ${words}`);
  if (missing.length > 0) throw new Error(`${missing.length} fact(s) no longer stated on NASA's pages`);
  if (CHECK) return;
  const doc = {
    source: 'NASA, Global Precipitation Measurement mission education pages',
    retrieved: new Date().toISOString().slice(0, 10),
    pages: PAGES,
    manga: [ENTRY],
  };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
