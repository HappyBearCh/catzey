/**
 * Fetch the Institute of Museum and Library Services awards that bear on
 * pages here, and write them to data/imls-grants.json.
 *
 *   npx tsx scripts/import-imls-grants.ts          # fetch and write
 *   npx tsx scripts/import-imls-grants.ts --check  # fetch and report only
 *
 * Source: IMLS's public award pages (imls.gov/grants/awarded/<log number>),
 * the same records its "awarded grants" search — listed on data.gov — shows.
 * Public domain, as works of the U.S. government.
 *
 * The awards are picked by hand. A full-text search of the IMLS awards for
 * "manga" returns one; "comics", "graphic novels", "Japanese art" and
 * "woodblock prints" return a handful more, about comics in general,
 * Iroquois art or modern printmaking — none tied to a page here — and they
 * are left out. Each pick names the pages it belongs on and why.
 */

import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'data', 'imls-grants.json');
const CHECK = process.argv.includes('--check');

type Link = { kind: 'learn' | 'glossary'; slug: string };

const PICKS: Record<string, { links: Link[]; why: string }> = {
  'RE-254943-OLS-23': {
    links: [
      { kind: 'learn', slug: 'where-to-read-manga-legally' },
      { kind: 'glossary', slug: 'manga' },
    ],
    why: 'a study of why teens read manga, and how libraries can serve them; the guide sends readers to libraries',
  },
};

export interface ImlsGrant {
  logNumber: string;
  program: string;
  fiscalYear: number;
  amount: number;
  institution: string;
  city: string;
  state: string;
  description: string;
  url: string;
  links: Link[];
}

const text = (html: string) =>
  html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&amp;/g, '&')
    .replace(/&#0?39;|&rsquo;|&#8217;/g, '’')
    .replace(/&quot;|&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

/** The value printed after a label on the award page: "Fiscal Year" → "2023". */
function after(lines: string[], label: string): string {
  const i = lines.indexOf(label);
  if (i < 0 || !lines[i + 1]) throw new Error(`no "${label}"`);
  return lines[i + 1];
}

async function fetchGrant(logNumber: string): Promise<ImlsGrant> {
  const url = `https://www.imls.gov/grants/awarded/${logNumber.toLowerCase()}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'catzye-data-import/1.0' } });
  if (!res.ok) throw new Error(`${logNumber}: IMLS answered ${res.status}`);
  const lines = text(await res.text());
  // The page reads: Program | … | Fiscal Year | … | Federal Funds | … | City | …
  // | State | … | <institution> | Log Number: | <number> | <description>
  const log = lines.indexOf('Log Number:');
  if (log < 0 || lines[log + 1] !== logNumber) throw new Error(`${logNumber}: log number not found on its page`);
  return {
    logNumber,
    program: after(lines, 'Program'),
    fiscalYear: Number(after(lines, 'Fiscal Year')),
    amount: Number(after(lines, 'Federal Funds').replace(/[$,]/g, '')),
    institution: lines[log - 1],
    city: after(lines, 'City'),
    state: after(lines, 'State'),
    description: lines[log + 2],
    url,
    links: PICKS[logNumber].links,
  };
}

async function main() {
  const grants: ImlsGrant[] = [];
  for (const n of Object.keys(PICKS)) {
    const g = await fetchGrant(n);
    if (!Number.isFinite(g.amount) || !g.fiscalYear) throw new Error(`${n}: could not read amount or year`);
    grants.push(g);
    console.log(`${n} · ${g.fiscalYear} · $${g.amount.toLocaleString('en-US')} · ${g.institution} (${g.city}, ${g.state})`);
    console.log(`  ${g.program}`);
    console.log(`  ${g.description.slice(0, 160)}…`);
  }
  if (CHECK) return;
  const doc = {
    source: 'Institute of Museum and Library Services, awarded grants',
    retrieved: new Date().toISOString().slice(0, 10),
    grants,
  };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
