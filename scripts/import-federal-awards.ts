/**
 * Every federal award whose description names manga or anime, from
 * USAspending.gov, written to data/federal-awards.json.
 *
 *   npx tsx scripts/import-federal-awards.ts          # fetch and write
 *   npx tsx scripts/import-federal-awards.ts --check  # fetch and report only
 *
 * Source: USAspending.gov, the Treasury's public record of federal spending
 * (keyless API; public domain). Its search covers awards from fiscal 2008.
 *
 * How the list was made. The award search was run for manga, anime,
 * mangaka, otaku, cosplay, Hokusai, ukiyo-e, Tezuka, "Japanese comics",
 * "Japanese animation", Pokemon and Doraemon, over grants and contracts, and
 * every result whose description holds one of those as a whole word was
 * read. Most are not about comics: the "MaNGA" galaxy survey (NSF, NASA),
 * manganese, "La Manga Pass", "Nosy Manga" in Madagascar, a gene called
 * Pokemon, part numbers, and State Department travel to Bucaramanga
 * ("B/MANGA"). What is left is below, each read and kept by hand.
 *
 * USAspending starts in fiscal 2008, so the National Science Foundation's own
 * award search (keyless, public domain) was searched as well, for the same
 * words and for fansub, "Japanese popular culture", Studio Ghibli and
 * Miyazaki. Besides the MaNGA survey it holds one: "Global Anime" (2006).
 * NSF awards are listed in NSF_PICKS and read from that API.
 *
 * `links` places an award on a page here only where the page is about what
 * the award paid for; the rest appear on /open-data alone. The NEH and IMLS
 * awards already have their own panels and are listed for the totals only.
 */

import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'data', 'federal-awards.json');
const CHECK = process.argv.includes('--check');

type Link = { kind: 'glossary' | 'learn'; slug: string };

/**
 * `recipient` and `summary` are ours, written from the record: USAspending
 * keeps names and descriptions in capitals, often cut short ("ARTS EXCHNAGE
 * C"), and recasing them by rule mangles proper names. The record's own text
 * is kept beside them in `description`.
 */
const PICKS: Record<string, { recipient: string; summary: string; links: Link[]; shownElsewhere?: 'neh' | 'imls' }> = {
  // Navy fleet logistics, Yokosuka: "MANGA PROJECT". Nothing more is recorded.
  'CONT_AWD_N6264907P0879_9700_-NONE-_-NONE-': {
    recipient: 'Osaka Shoseki',
    summary: 'A contract recorded only as “Manga project”',
    links: [],
  },
  // State Department grants for the Okinawan-American Manga Contest.
  ASST_NON_SJA80009GR092_019: {
    recipient: 'Okinawan-American High School Arts Exchange',
    summary: 'The 2nd Okinawan-American Manga Contest, in Okinawa',
    links: [],
  },
  ASST_NON_SJA80010GR135_019: {
    recipient: 'Okinawan-American High School Arts Exchange',
    summary: 'The 3rd Okinawan-American Manga Contest, in Okinawa',
    links: [],
  },
  // NEA: "Manga High", a documentary about the Comic Book Project.
  'ASST_NON_12-3446-7158_417': {
    recipient: 'API Arts and Outreach',
    summary: 'Research and pre-production for “Manga High,” a documentary about young people in the Comic Book Project',
    links: [],
  },
  // NEA: the stage play "Anime Momotaro" — a play, not an anime.
  'ASST_NON_13-3200-7024_417': {
    recipient: 'Imagination Stage',
    summary: 'The East Coast premiere of the play “Anime Momotaro”',
    links: [],
  },
  // NEA: a museum residency by the manga artist Aya Kakeda.
  'ASST_NON_15-4400-7118_417': {
    recipient: 'Children’s Museum of the Upstate',
    summary: 'A residency by the manga artist Aya Kakeda, with the exhibition “Hello from Japan!”',
    links: [],
  },
  // NASA Goddard buys science manga from a Japanese studio: the glossary's
  // "government bodies use manga to explain" in a federal ledger.
  'CONT_AWD_NNG15HC01P_8000_-NONE-_-NONE-': {
    recipient: 'Hayanon’s Science Comic Studio',
    summary: 'Science manga comic books, bought by Goddard Space Flight Center',
    links: [{ kind: 'glossary', slug: 'educational-manga' }],
  },
  // Already on the site, through their own agencies' data.
  // The production grant for the same film. USAspending holds its record,
  // but its keyword search did not return it (December 2026): the search
  // is not exhaustive, and this one is fetched by its id.
  ASST_NON_TR30059025_418: {
    recipient: 'The Catticus Corporation',
    summary: 'Production of “Tezuka: God of Manga,” a documentary',
    links: [],
    shownElsewhere: 'neh',
  },
  ASST_NON_TD27793521_418: {
    recipient: 'The Catticus Corporation',
    summary: 'Development of “Tezuka: God of Manga,” a documentary',
    links: [],
    shownElsewhere: 'neh',
  },
  'ASST_NON_RE-254943-OLS-23_474': {
    recipient: 'Queens College (Research Foundation of CUNY)',
    summary: 'A three-year study of why BIPOC teens read manga',
    links: [],
    shownElsewhere: 'imls',
  },
};

export interface FederalAward {
  id: string;
  /** The agency's own number for the award. */
  piid: string;
  kind: 'grant' | 'contract';
  agency: string;
  office: string | null;
  /** The recipient's name as we print it. */
  recipient: string;
  /** The name as the record gives it. */
  recordedRecipient: string;
  place: string;
  amount: number;
  date: string;
  /** Our one-line account of what the award paid for. */
  summary: string;
  /** The record's description, verbatim. */
  description: string;
  url: string;
  links: Link[];
  shownElsewhere?: 'neh' | 'imls';
  /** Where the record is read from: USAspending unless marked. */
  source?: 'nsf';
}

const firstWord = (s: string) => s.toLowerCase().replace(/^the\s+/, '').match(/[a-z]+/)?.[0];

async function fetchAward(id: string): Promise<FederalAward> {
  const res = await fetch(`https://api.usaspending.gov/api/v2/awards/${encodeURIComponent(id)}/`, {
    headers: { 'User-Agent': 'catzye-data-import/1.0' },
  });
  if (!res.ok) throw new Error(`${id}: USAspending answered ${res.status}`);
  const a = await res.json();
  const pop = a.place_of_performance ?? {};
  const sub = a.awarding_agency?.subtier_agency?.name;
  const top = a.awarding_agency?.toptier_agency?.name;
  return {
    id,
    piid: a.piid ?? a.fain ?? id,
    kind: id.startsWith('CONT_') ? 'contract' : 'grant',
    agency: sub && sub !== top ? `${top} (${sub})` : top,
    office: a.awarding_agency?.office_agency_name ?? null,
    recordedRecipient: a.recipient?.recipient_name,
    place: [pop.city_name, pop.state_code ?? pop.country_name].filter(Boolean).join(', '),
    amount: Number(a.total_obligation),
    date: a.period_of_performance?.start_date,
    description: (a.description ?? '').replace(/\s+/g, ' ').trim(),
    url: `https://www.usaspending.gov/award/${id}`,
    ...PICKS[id],
  };
}

/** NSF award number → our account of it, as for PICKS. */
const NSF_PICKS: Record<string, { recipient: string; summary: string; links: Link[] }> = {
  // Cultural Anthropology grant; Ian R. Condry is the principal investigator.
  '0618008': {
    recipient: 'Massachusetts Institute of Technology',
    summary:
      'Ethnographic fieldwork on how anime went global — with its studios in Tokyo, its American distributors, and the fans who circulate it online',
    links: [],
  },
};

async function fetchNsfAward(id: string): Promise<FederalAward> {
  const fields = 'id,title,startDate,awardeeName,awardeeCity,awardeeStateCode,fundsObligatedAmt,dirAbbr,divAbbr,fundProgramName';
  const res = await fetch(`https://api.nsf.gov/services/v1/awards/${id}.json?printFields=${fields}`, {
    headers: { 'User-Agent': 'catzye-data-import/1.0' },
  });
  if (!res.ok) throw new Error(`${id}: NSF answered ${res.status}`);
  const a = (await res.json()).response?.award?.[0];
  if (!a) throw new Error(`${id}: no such NSF award`);
  const [m, d, y] = String(a.startDate).split('/');
  return {
    id: `NSF_${id}`,
    piid: id,
    kind: 'grant',
    agency: 'National Science Foundation',
    office: a.fundProgramName ?? null,
    recordedRecipient: a.awardeeName,
    place: [a.awardeeCity, a.awardeeStateCode].filter(Boolean).join(', '),
    amount: Number(a.fundsObligatedAmt),
    date: `${y}-${m}-${d}`,
    description: a.title,
    url: `https://www.nsf.gov/awardsearch/showAward?AWD_ID=${id}`,
    source: 'nsf',
    ...NSF_PICKS[id],
  };
}

async function main() {
  const awards: FederalAward[] = [];
  for (const id of Object.keys(NSF_PICKS)) {
    const a = await fetchNsfAward(id);
    if (!Number.isFinite(a.amount) || !/^\d{4}-\d{2}-\d{2}$/.test(a.date) || !a.recordedRecipient) throw new Error(`${id}: incomplete record`);
    if (firstWord(a.recipient) !== firstWord(a.recordedRecipient))
      throw new Error(`${id}: "${a.recipient}" does not match "${a.recordedRecipient}"`);
    awards.push(a);
    console.log(`${a.date} · NSF · ${a.recipient} · $${a.amount.toLocaleString('en-US')}
  ${a.summary}`);
  }
  for (const id of Object.keys(PICKS)) {
    const a = await fetchAward(id);
    if (!Number.isFinite(a.amount) || !a.date || !a.recordedRecipient) throw new Error(`${id}: incomplete record`);
    // Our printed name must start as the record's does. CUNY's research
    // foundation is printed as the college that did the work, so the awards
    // shown elsewhere are exempt.
    if (!a.shownElsewhere && firstWord(a.recipient) !== firstWord(a.recordedRecipient))
      throw new Error(`${id}: "${a.recipient}" does not match "${a.recordedRecipient}"`);
    awards.push(a);
    console.log(`${a.date} · ${a.agency} · ${a.recipient} · $${a.amount.toLocaleString('en-US')}\n  ${a.summary}`);
  }
  awards.sort((a, b) => a.date.localeCompare(b.date));
  if (CHECK) return;
  const doc = {
    source: 'USAspending.gov, award search and award records; NSF Award Search API',
    retrieved: new Date().toISOString().slice(0, 10),
    awards,
  };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
