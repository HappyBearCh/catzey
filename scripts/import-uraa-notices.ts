/**
 * Notices of Intent to Enforce restored U.S. copyrights in manga and their
 * anime, from the Federal Register, written to data/uraa-notices.json.
 *
 *   npx tsx scripts/import-uraa-notices.ts          # fetch, check and write
 *   npx tsx scripts/import-uraa-notices.ts --check  # fetch and check only
 *
 * Background. The Uruguay Round Agreements Act restored U.S. copyright, from
 * 1 January 1996, to foreign works that had fallen into the public domain
 * here — most often for want of American formalities such as notice or
 * renewal. An owner who meant to enforce a restored copyright against
 * people already using the work filed a Notice of Intent to Enforce (NIE)
 * with the Copyright Office, which published the lists in the Federal
 * Register, owner by owner, titles beneath.
 *
 * Source: the Federal Register (federalregister.gov API, keyless; public
 * domain). The lists were searched for the titles of every series here and
 * for Japanese studios and publishers; the matches were read and are picked
 * below. Each pick names the document, the owner heading as printed and the
 * titles as printed, and the script fails unless the owner heading is in
 * the document and every title follows it before the next owner heading.
 *
 * Not taken: Mitsuteru Yokoyama's own notice for "Tetsujin niju hachi go"
 * (no page here), Toho's films of Adachi's "Nine" and "Hiatari ryoko!" (not
 * series pages here), and title coincidences ("Phoenix" by H. G. Wells).
 */

import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'data', 'uraa-notices.json');
const CHECK = process.argv.includes('--check');

type Link = { kind: 'series' | 'creator'; slug: string };

interface Pick {
  doc: string;
  owner: string;
  titles: string[];
  links: Link[];
}

const PICKS: Pick[] = [
  {
    doc: '97-33232',
    owner: 'Tezuka Productions Company, Ltd.',
    titles: ['Janguru taitei (1950-1954).', 'Tetsuwan atom (1952-1968).'],
    links: [
      { kind: 'series', slug: 'astro-boy' },
      { kind: 'creator', slug: 'osamu-tezuka' },
    ],
  },
  {
    doc: '97-33232',
    owner: 'Mushi Productions Kabushiki Kaisha.',
    titles: ['Janguru taitei (1965-1966).', 'Shin Janguru taitei susume leo (1966-1967).', 'Tetsuwan atom (1963-1966).'],
    links: [
      { kind: 'series', slug: 'astro-boy' },
      { kind: 'creator', slug: 'osamu-tezuka' },
    ],
  },
  {
    doc: '98-2262',
    owner: 'Toho Company, Ltd. & Tezuka Production.',
    titles: ['Hinotori 2772 ai no cosumo zoon.'],
    links: [{ kind: 'series', slug: 'phoenix' }],
  },
  {
    doc: '96-22138',
    owner: 'Toei Animation Company, Ltd.',
    titles: [
      'Ararara! tama ga nai!', 'Ayaushi! Kuririn.', 'Bulma to son goku.', 'Derukai!? shugyo no iryoku.',
      'Deta! Kyoteki Gillan.', 'Dragon ball ubawareru.', 'Dragon ball--makafushigi dai bouken.',
      'Dragon ball--Mashinjo no nemurihime.', 'Dragon ball--Shenron no densetsun.', 'Flying pan yama no gyumao.',
      'Fushigina onnanoko lunch.', 'Gekitotsu! pawa tai pawa.', 'Goku no dai henshin.', 'Goku no ribal sanjo!',
      'Goku saidai no pinchi.', 'Hitosarai youkai Oolong.', 'Inochigake! gyunyu haitatsu.', 'Kame sennin no kinto un.',
      'Kamesenryu kitsui shugyo.', 'Kamke sennin no kamehameha.', 'Kesshosen da! kamehameha.',
      'Kuririn Hisshi no daikobosen.', 'Mayonaka no houmonsha tachi.', 'Shenron eno negai.', 'Shugyou ishi sagashi.',
      'Tate Goku! osorubeki tenku pekejiken.', 'Tenkaichi budokai hajimaru.', 'Tsuini dragon arawaru!',
      'Tsuyokute warui sabaku no Yamucha.', 'Usagi oyabun no tokuiwaza.', 'Yamucha vs. Jacky Chun.',
    ],
    links: [{ kind: 'series', slug: 'dragon-ball' }],
  },
  {
    doc: '98-2262',
    owner: 'Toho Company, Ltd., Fuji Television, Asahi Tsushinsha.',
    titles: ['Touch sebango no nai ace.'],
    links: [{ kind: 'series', slug: 'touch' }],
  },
  {
    doc: '98-2262',
    owner: 'Toho Company, Ltd., Fuji Television, Asahi Tsushinsha, Shogakukan & O B Kikaku.',
    titles: ['Touch 2 sayonara no okurimono.'],
    links: [{ kind: 'series', slug: 'touch' }],
  },
  {
    doc: '98-2262',
    owner: 'Toho Company, Ltd., Fuji Television, Asahi Tsushinsha, Shogagukan, O. B. Kikaku.',
    titles: ['Touch 3 kimiga torisugita atoni.'],
    links: [{ kind: 'series', slug: 'touch' }],
  },
  {
    doc: '98-2262',
    owner: 'Toho Company, Ltd., Nippon TV Hosomou, Yomiuri TV Hoso & Tokyo Movie Shinsha.',
    titles: ['Lupin Sansei Babylon no ogondensetsu.'],
    links: [{ kind: 'series', slug: 'lupin-iii' }],
  },
];

export interface UraaNotice {
  doc: string;
  date: string;
  /** "62 FR 66803": volume, and the page the owner's entry is on. */
  citation: string;
  url: string;
  owner: string;
  titles: string[];
  links: Link[];
}

interface Doc {
  date: string;
  volume: string;
  url: string;
  /** Lines of the printed list, owner headings re-joined where they wrap. */
  lines: { text: string; indented: boolean; page: number }[];
}

async function getDoc(n: string): Promise<Doc> {
  const meta = await (
    await fetch(
      `https://www.federalregister.gov/api/v1/documents/${n}.json?fields[]=citation&fields[]=publication_date&fields[]=html_url&fields[]=raw_text_url`,
      { headers: { 'User-Agent': 'catzye-data-import/1.0' } },
    )
  ).json();
  const raw = await (await fetch(meta.raw_text_url, { headers: { 'User-Agent': 'catzye-data-import/1.0' } })).text();
  const lines: Doc['lines'] = [];
  let page = Number(meta.citation.split(' FR ')[1]);
  let prev: Doc['lines'][number] | null = null;
  for (const l of raw.replace(/<[^>]+>/g, '').split('\n')) {
    const p = l.match(/^\[\[Page (\d+)\]\]/);
    if (p) {
      page = Number(p[1]);
      continue;
    }
    if (!l.trim()) {
      prev = null;
      continue;
    }
    const indented = /^\s{2,}/.test(l);
    // A wrapped owner heading continues at column 0 after a line ending in
    // a space ("…Shogakukan & O B " / "Kikaku.").
    if (prev && !indented && !prev.indented && / $/.test(prev.text)) {
      prev.text += l.trim();
      continue;
    }
    prev = { text: l.trimEnd().replace(/^\s+/, ''), indented, page };
    if (/ $/.test(l)) prev.text += ' ';
    lines.push(prev);
  }
  for (const x of lines) x.text = x.text.trim();
  return { date: meta.publication_date, volume: meta.citation.split(' FR ')[0], url: meta.html_url, lines };
}

async function main() {
  const docs = new Map<string, Doc>();
  const out: UraaNotice[] = [];
  for (const p of PICKS) {
    if (!docs.has(p.doc)) docs.set(p.doc, await getDoc(p.doc));
    const d = docs.get(p.doc)!;
    const at = d.lines.findIndex((l) => l.text === p.owner);
    if (at < 0) throw new Error(`${p.doc}: owner "${p.owner}" not found`);
    // The owner's block: the lines after the heading until the next heading.
    // In indented lists a heading is a line at column 0; in the 1996 lists,
    // which are not indented, the block is checked to hold the titles in order.
    const indentedList = d.lines[at + 1]?.indented ?? false;
    const block: string[] = [];
    for (let i = at + 1; i < d.lines.length && block.length < 60; i++) {
      const l = d.lines[i];
      if (indentedList && !l.indented) break;
      block.push(l.text);
    }
    let from = 0;
    for (const t of p.titles) {
      const k = block.indexOf(t, from);
      if (k < 0) throw new Error(`${p.doc}: "${t}" is not listed under "${p.owner}"`);
      from = k + 1;
    }
    out.push({
      doc: p.doc,
      date: d.date,
      citation: `${d.volume} FR ${d.lines[at].page}`,
      url: d.url,
      // The list's closing period goes; an abbreviation's ("Ltd.") stays.
      owner: p.owner.replace(/(?<!\b(?:Ltd|Inc|Co|Corp))\.$/, ''),
      titles: p.titles.map((t) => t.replace(/\.$/, '')),
      links: p.links,
    });
    console.log(`✓ ${p.doc} ${d.date} ${d.volume} FR ${d.lines[at].page} · ${p.owner} · ${p.titles.length} title(s)`);
  }
  if (CHECK) return;
  const doc = {
    source: 'Federal Register, Copyright Office lists of Notices of Intent to Enforce restored copyrights (URAA)',
    retrieved: new Date().toISOString().slice(0, 10),
    notices: out,
  };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
