/**
 * Product recalls by the U.S. Consumer Product Safety Commission that name a
 * series, written to data/cpsc-recalls.json.
 *
 *   npx tsx scripts/import-cpsc-recalls.ts          # fetch and write
 *   npx tsx scripts/import-cpsc-recalls.ts --check  # fetch and report only
 *
 * Source: CPSC Recalls API (saferproducts.gov/RestWebServices/Recall), keyless.
 *
 * Every recall since 1990 (about 9,000) was searched for every series'
 * English and romanized titles, and for anime, manga and character terms.
 * Almost all hits are other things of the same name (bleach the cleaner,
 * monster trucks, a "Kingdom" bicycle chain). Two recalls name our series:
 * Team Work Trading's children's metal pendants, recalled in September 2009
 * for lead and the recall expanded that November. Recalls of Pokémon and
 * Hello Kitty goods were found too; we have no page for either.
 *
 * Kept verbatim: CPSC's title, the sentence of its description that names
 * the series, the hazard, the units and where the goods were sold. The
 * summary is ours.
 */

import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'data', 'cpsc-recalls.json');
const CHECK = process.argv.includes('--check');
const API = 'https://www.saferproducts.gov/RestWebServices/Recall?format=json&RecallNumber=';

const PICKS: { recall: string; slugs: string[]; quote: string; summary: string }[] = [
  {
    recall: '09338',
    slugs: ['bleach', 'naruto'],
    quote:
      'The pendants have various animated symbols including a dog tag with fire symbol (Bleach), knife and lion symbol (Final Fantasy), Mickey Mouse symbol (Kingdom of Hearts), and a burning sun symbol (Naruto).',
    summary:
      'Team Work Trading of Los Angeles recalled about 1,400 children’s masks and pendants for high levels of lead; among the pendants were ones with symbols from Bleach and Naruto.',
  },
  {
    recall: '10049',
    slugs: ['bleach', 'death-note', 'naruto', 'one-piece'],
    quote:
      'The pendants feature symbols from the following animations/cartoons: "Bleach," "Death Note," "Naruto" and "One Piece."',
    summary:
      'In November 2009 Team Work Trading expanded the recall, for high levels of lead, to about 1,500 children’s metal pendants with symbols from Bleach, Death Note, Naruto and One Piece, sold for $3 to $4 between November 2008 and March 2009.',
  },
];

export interface CpscRecall {
  recall: string;
  slugs: string[];
  date: string;
  title: string;
  quote: string;
  summary: string;
  units: string;
  url: string;
}

async function main() {
  const out: CpscRecall[] = [];
  for (const p of PICKS) {
    const res = await fetch(API + p.recall, { signal: AbortSignal.timeout(90_000) });
    if (!res.ok) throw new Error(`recall ${p.recall}: ${res.status}`);
    const [r] = await res.json();
    if (!r || r.RecallNumber !== p.recall) throw new Error(`recall ${p.recall} not found`);
    if (!r.Description.includes(p.quote)) throw new Error(`recall ${p.recall}: quote not in description`);
    out.push({
      recall: p.recall,
      slugs: p.slugs,
      date: r.RecallDate.slice(0, 10),
      title: r.Title.trim(),
      quote: p.quote,
      summary: p.summary,
      units: r.Products?.[0]?.NumberOfUnits ?? '',
      url: r.URL,
    });
    console.log(`${r.RecallDate.slice(0, 10)} ${p.recall} ${r.Title.trim()} → ${p.slugs.join(', ')}`);
  }
  if (CHECK) return;
  const doc = { source: 'U.S. Consumer Product Safety Commission, Recalls API', retrieved: new Date().toISOString().slice(0, 10), recalls: out };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
