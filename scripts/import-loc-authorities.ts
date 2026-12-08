/**
 * Match every creator in data/creators.json to its Library of Congress Name
 * Authority File record, and write what LoC says to data/loc-authorities.json.
 *
 *   npx tsx scripts/import-loc-authorities.ts          # fetch and write
 *   npx tsx scripts/import-loc-authorities.ts --check  # fetch and report only
 *
 * Source: id.loc.gov, the Library of Congress Linked Data Service — a public U.S.
 * government dataset with no key and no licence restriction. Nothing here is
 * written by us: every field in the output is LoC's own, copied as published.
 *
 * Matching is deliberately strict, because a wrong authority is worse than none.
 * A candidate is accepted only when
 *   1. one of its non-Latin labels equals our nativeName (spaces and dots
 *      ignored) — "native-script", the strong match; or
 *   2. its romanized heading is our surname + given name, LoC files it under
 *      cartoonists or comics, and its birth year equals our bornYear —
 *      "romanized+year"; or
 *   3. its romanized heading is our name and LoC's own source citations name
 *      one of the creator's works in data/works.json — "romanized+work"; or
 *   4. it is listed in REVIEWED below, checked by hand — "reviewed".
 * Everything else is reported as unmatched and left out. The run also lists
 * every creator whose bornYear disagrees with LoC, so the profile can be
 * checked by hand: the script never edits creators.json.
 */

import fs from 'fs';
import path from 'path';

const DATA = path.join(process.cwd(), 'data');
const OUT = path.join(DATA, 'loc-authorities.json');
const CHECK = process.argv.includes('--check');
const ENDPOINT = 'https://id.loc.gov/authorities/names/suggest2';

interface CreatorRow {
  slug: string;
  name: string;
  nativeName: string | null;
  bornYear: number | null;
  role: string;
}

interface Hit {
  aLabel: string;
  uri: string;
  token: string;
  more?: {
    nonlatinLabels?: string[];
    variantLabels?: string[];
    rdftypes?: string[];
    occupations?: string[];
    activityfields?: string[];
    birthdates?: string[];
    deathdates?: string[];
    birthplaces?: string[];
    sources?: string[];
  };
}

export interface LocAuthority {
  slug: string;
  lccn: string;
  uri: string;
  heading: string;
  nativeLabels: string[];
  birthDate: string | null;
  deathDate: string | null;
  birthPlace: string | null;
  occupations: string[];
  fields: string[];
  matchedBy: 'native-script' | 'romanized+year' | 'romanized+work' | 'reviewed';
  /** For a reviewed match: the citation in LoC's own record that settles it. */
  evidence?: string;
}

/** Romanization folded: macrons, apostrophes, and the oh/ou/uu long-vowel spellings. */
const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/o[hu](?![aeiou])/g, 'o')
    .replace(/uu/g, 'u');

// LoC often records a name in its traditional (kyūjitai) form or with a
// variant character; the person is the same. Folded before comparing only.
const ITAIJI: Record<string, string> = {
  薰: '薫', 澤: '沢', 齋: '斎', 齊: '斉', 邊: '辺', 邉: '辺', 髙: '高', 濱: '浜', 﨑: '崎', 廣: '広',
  國: '国', 圓: '円', 榮: '栄', 惠: '恵', 實: '実', 壽: '寿', 龍: '竜', 眞: '真', 德: '徳', 黑: '黒',
  藏: '蔵', 與: '与', 緖: '緒', 寬: '寛', 涉: '渉', 鷗: '鴎', 來: '来', 嶋: '島', 嶌: '島', 樂: '楽', 學: '学', 豐: '豊', 曉: '暁',
};

/**
 * "尾田栄一郎, 1975-" → "尾田栄一郎". Spaces, middle dots and full stops are
 * ignored, katakana is folded to hiragana and variant kanji to their common form.
 */
const nativeKey = (s: string) =>
  s
    .replace(/,\s*[\d?-]+.*$/, '')
    .replace(/\s*\([^)]*\)\s*/g, '')
    .replace(/[\s,・.･＝=‎‏]/g, '')
    .replace(/[ァ-ヶ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60))
    .replace(/[ぁぃぅぇぉっゃゅょゎ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) + 1))
    .replace(/./gu, (ch) => ITAIJI[ch] ?? ch);

const yearOf = (s: string | undefined) => (s && /^(\d{4})/.test(s) ? Number(s.slice(0, 4)) : null);

function queries(c: CreatorRow): string[] {
  const parts = c.name.split(/\s+/);
  const out: string[] = [];
  if (parts.length === 2) out.push(`${parts[1]} ${parts[0]}`);
  out.push(c.name);
  if (c.nativeName) out.push(c.nativeName.replace(/\s+/g, ''));
  return [...new Set(out)];
}

/** `anyType` drops the personal-name filter: a reviewed group such as CLAMP is filed as a corporate name. */
async function suggest(q: string, anyType = false): Promise<Hit[]> {
  const url = `${ENDPOINT}?q=${encodeURIComponent(q)}&searchtype=keyword${anyType ? '' : '&rdftype=PersonalName'}&count=20`;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (res.ok) return ((await res.json()) as { hits?: Hit[] }).hits ?? [];
    await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
  }
  throw new Error(`id.loc.gov failed for ${q}`);
}

function isComics(h: Hit): boolean {
  const words = [...(h.more?.occupations ?? []), ...(h.more?.activityfields ?? [])].join(' ');
  return /cartoon|comic|manga|illustrat|graphic novel/i.test(words);
}

function citesWork(h: Hit, titles: string[]): boolean {
  const cited = fold((h.more?.sources ?? []).join(' '));
  return titles.some((t) => fold(t).length >= 4 && cited.includes(fold(t)));
}

function judge(c: CreatorRow, h: Hit, titles: string[]): LocAuthority['matchedBy'] | null {
  if (!(h.more?.rdftypes ?? []).includes('PersonalName')) return null;
  if (c.nativeName) {
    const ours = nativeKey(c.nativeName);
    const theirs = [...(h.more?.nonlatinLabels ?? []), ...(h.more?.variantLabels ?? [])].map(nativeKey);
    // Japanese names repeat too (there is an Akira Amano born 1946), so the
    // script alone is not enough: the record must also be about comics, cite
    // one of the works, or carry our birth year.
    if (theirs.includes(ours)) {
      const born = yearOf(h.more?.birthdates?.[0]);
      if (isComics(h) || citesWork(h, titles) || (c.bornYear && born === c.bornYear)) return 'native-script';
    }
  }
  const parts = c.name.split(/\s+/);
  const head = fold(h.aLabel.replace(/\s*\([^)]*\)/g, '').replace(/,\s*[\d?-]+.*$/, ''));
  const wanted = parts.length === 2 ? fold(`${parts[1]}${parts[0]}`) : fold(c.name);
  const born = yearOf(h.more?.birthdates?.[0]);
  if (head !== wanted) return null;
  if (isComics(h) && c.bornYear && born === c.bornYear) return 'romanized+year';
  if (citesWork(h, titles) && (!c.bornYear || !born || born === c.bornYear)) return 'romanized+work';
  return null;
}

/** LoC repeats labels and sometimes leaves a bare URI where a label belongs. */
const tidy = (xs: string[] | undefined) =>
  [...new Set((xs ?? []).filter((x) => !/^https?:/.test(x)).map((x) => x[0].toUpperCase() + x.slice(1)))];

function toAuthority(c: CreatorRow, h: Hit, matchedBy: LocAuthority['matchedBy']): LocAuthority {
  const native = (h.more?.nonlatinLabels ?? [])
    .map((l) => l.replace(/,\s*[\d?-]+.*$/, ''))
    .filter((l, i, a) => a.indexOf(l) === i);
  const headingDates = h.aLabel.match(/,\s*(\d{4})-(\d{4})?$/) ?? [];
  return {
    slug: c.slug,
    lccn: h.token,
    uri: h.uri.replace(/^http:/, 'https:'),
    heading: h.aLabel,
    nativeLabels: native,
    // The heading's own dates ("Toriyama, Akira, 1955-2024") stand in when the
    // record has no separate birth or death field.
    birthDate: h.more?.birthdates?.[0] ?? headingDates[1] ?? null,
    deathDate: h.more?.deathdates?.[0] ?? headingDates[2] ?? null,
    birthPlace: h.more?.birthplaces?.[0] ?? null,
    occupations: tidy(h.more?.occupations),
    fields: tidy(h.more?.activityfields),
    matchedBy,
  };
}

function yearClash(c: CreatorRow, h: Hit): number {
  const born = yearOf(h.more?.birthdates?.[0]);
  return c.bornYear && born && born !== c.bornYear ? 1 : 0;
}

const RANK: Record<LocAuthority['matchedBy'], number> = {
  'native-script': 0,
  'romanized+year': 1,
  'romanized+work': 2,
  reviewed: 3,
};

/**
 * Records the rules above cannot reach — usually because LoC cites a work by
 * its Japanese romanization (Shitī hantā) or by an earlier series — checked by
 * hand against the record's own source notes. Each names the citation that
 * settles it, quoted from the record. Used only when no rule matched.
 */
/** `query`, when given, is the heading search that reaches the record. */
const REVIEWED: Record<string, { lccn: string; evidence: string; query?: string }> = {
  'yoichi-takahashi': { lccn: 'nr98013143', evidence: 'Kyaputen tsubasa, 1982-1989; comics artist, b. 1960' },
  'tsukasa-hojo': { lccn: 'nr98013049', evidence: 'Shitī hantā, 1986-1992; comics artist, b. 1959' },
  'karuho-shiina': { lccn: 'no2010085251', evidence: 'Kimi no todoke, 2010' },
  'yoshito-usui': { lccn: 'no2005045149', evidence: 'Kureyon Shin-chan, 1992-' },
  kakifly: { lccn: 'no2010189076', evidence: 'K-On, 2010' },
  'kozue-amano': { lccn: 'n2009017832', evidence: 'Aqua, 2007-, the series that became Aria' },
  'kengo-hanazawa': { lccn: 'n2014047102', evidence: 'Ai amu a hīrō, 2009-' },
  'tetsu-kariya': { lccn: 'nr96038536', evidence: 'b. 1941; writer of comic books' },
  'masakazu-katsura': { lccn: 'no00066735', evidence: 'Shadow lady, 1999' },
  'julietta-suzuki': { lccn: 'no2009161247', evidence: 'Karakuri Odette, 2009; Japanese mangaka' },
  'yuki-kodama': { lccn: 'n2013072001', evidence: 'Sakamichi no aporon, 2012' },
  'kei-sanbe': { lccn: 'n2007084019', evidence: 'Kamiyadori, 2006-; Japanese manga author' },
  'mizuho-kusanagi': { lccn: 'n2007046591', evidence: 'Mugen spiral, 2007-' },
  'shinobu-ohtaka': { lccn: 'n2009050714', evidence: 'Sumomo mo, momo mo, 2009-; author of mangas' },
  'tsubasa-yamaguchi': { lccn: 'no2017117390', evidence: 'She and her cat, 2017; 山口 つばさ (mangaka)' },
  'takashi-nagasaki': { lccn: 'no2009204602', evidence: 'Pluto, 2009, co-authored with Naoki Urasawa' },
  'haro-aso': { lccn: 'no2010154472', evidence: 'Hyde & Closer, 2010; Shonen Sunday' },
  adachitoka: { lccn: 'n2007061996', evidence: 'Alive, 2007-; joint pseudonym of two manga artists' },
  'aki-hamaji': { lccn: 'no2023130047', evidence: 'Bocchi the Rock! 1, 2023' },
  one: { lccn: 'no2015151984', evidence: 'One-punch man. 01, 2015 (story by ONE); b. 1986', query: 'ONE, 1986-' },
  clamp: { lccn: 'no2004102338', evidence: 'Chobittsu, 2001-; pen name of Ōkawa Nanase, Nekoi Mick, Mokona Apapa and Igarashi Satsuki', query: 'CLAMP (Mangaka group)' },
  hero: { lccn: 'no2015153178', evidence: 'Horimiya. 01, 2015 (Hero X Daisuke Hagiwara)', query: 'Hero (Manga author)' },
  'suu-morishita': { lccn: 'no2018142322', evidence: 'Shortcake cake, 2018; creator duo Makiro and Nachiyan', query: 'suu Morishita (Mangaka group)' },
};

async function main() {
  const creators = JSON.parse(fs.readFileSync(path.join(DATA, 'creators.json'), 'utf8')) as CreatorRow[];
  const works = JSON.parse(fs.readFileSync(path.join(DATA, 'works.json'), 'utf8')) as {
    title: string;
    altTitles: string[];
    creatorSlugs: string[];
  }[];
  const titlesBy = (slug: string) =>
    works.filter((w) => w.creatorSlugs.includes(slug)).flatMap((w) => [w.title, ...w.altTitles]);
  const found: LocAuthority[] = [];
  const unmatched: string[] = [];
  const disagreements: string[] = [];

  for (const c of creators) {
    let match: LocAuthority | null = null;
    for (const q of queries(c)) {
      const hits = await suggest(q);
      // A native-script match outranks a romanized one wherever it appears.
      const ranked = hits
        .map((h) => ({ h, by: judge(c, h, titlesBy(c.slug)) }))
        .filter((x): x is { h: Hit; by: LocAuthority['matchedBy'] } => x.by !== null)
        // Within a rank, a record whose birth year agrees with ours wins: there
        // are two 森薫 in the file, born 1978 and 1983.
        .sort((a, b) => RANK[a.by] - RANK[b.by] || yearClash(c, a.h) - yearClash(c, b.h));
      if (ranked.length > 0) {
        match = toAuthority(c, ranked[0].h, ranked[0].by);
        break;
      }
      await new Promise((r) => setTimeout(r, 250));
    }
    if (!match && REVIEWED[c.slug]) {
      const { lccn, evidence, query } = REVIEWED[c.slug];
      // The record is fetched by the heading search and picked out by its
      // LCCN, so a withdrawn or renumbered record fails loudly here.
      for (const q of query ? [query, ...queries(c)] : queries(c)) {
        const hit = (await suggest(q, true)).find((h) => h.token === lccn);
        if (hit) {
          match = { ...toAuthority(c, hit, 'reviewed'), evidence };
          break;
        }
      }
      if (!match) throw new Error(`Reviewed record ${lccn} for ${c.slug} was not found — re-check it by hand`);
    }
    if (!match) {
      unmatched.push(`${c.slug} (${c.name}${c.nativeName ? `, ${c.nativeName}` : ''})`);
      continue;
    }
    found.push(match);
    const locYear = yearOf(match.birthDate ?? undefined);
    if (c.bornYear && locYear && c.bornYear !== locYear) {
      disagreements.push(`${c.slug}: ours ${c.bornYear}, LoC ${match.birthDate}`);
    }
    if (!c.bornYear && locYear) {
      disagreements.push(`${c.slug}: ours none, LoC ${match.birthDate}`);
    }
    process.stdout.write(`${({ 'native-script': '✓', 'romanized+year': '~', 'romanized+work': '≈', reviewed: '☑' } as const)[match.matchedBy]} ${c.slug} → ${match.lccn}\n`);
  }

  console.log(`\nMatched ${found.length} of ${creators.length}.`);
  console.log(`Unmatched (${unmatched.length}):\n  ${unmatched.join('\n  ')}`);
  console.log(`Birth year to review (${disagreements.length}):\n  ${disagreements.join('\n  ')}`);

  if (!CHECK) {
    found.sort((a, b) => a.slug.localeCompare(b.slug));
    const payload = {
      source: 'Library of Congress Name Authority File (id.loc.gov)',
      retrieved: new Date().toISOString().slice(0, 10),
      authorities: found,
    };
    fs.writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`);
    console.log(`Wrote ${path.relative(process.cwd(), OUT)}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
