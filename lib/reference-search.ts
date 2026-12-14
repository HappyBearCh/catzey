import { getAllWorks, getAllCreators, getAllGlossaryTerms } from '@/lib/education';

// Lowercase, accents dropped ("Shōnen" finds "shonen"), punctuation as space.
const fold = (t: string) =>
  t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export interface RefHit {
  href: string;
  kind: 'Series' | 'Creator' | 'Glossary';
  title: string;
  note: string;
  score: number;
}

/**
 * The reference entries a query names: series by title or alternative title,
 * creators by name, glossary terms by term or alias. An exact name ranks
 * first, then a name the query starts or a surname in a person's name, then
 * any whole-word match. A match on an alias counts a little less than one on
 * the entry's own name, and on a tie a series or creator comes before a term.
 */
export function matchReference(q: string, limit = 8): RefHit[] {
  const query = fold(q);
  if (query.length < 2) return [];
  const one = (n: string, person: boolean) => {
    const f = fold(n);
    if (f === query) return 3;
    if (f.startsWith(query)) return 2;
    if ((' ' + f + ' ').includes(' ' + query + ' ')) return person ? 2 : 1;
    return 0;
  };
  // The first name is the entry's own; the rest are aliases, worth a little less.
  const score = (names: (string | null | undefined)[], person = false) => {
    let best = 0;
    names.forEach((n, i) => {
      if (n) best = Math.max(best, one(n, person) - (i > 0 ? 0.5 : 0));
    });
    return best >= 1 ? best : 0;
  };
  const kindRank = { Series: 0, Creator: 0, Glossary: 1 } as const;
  const hits: RefHit[] = [];
  for (const w of getAllWorks()) {
    const s = score([w.title, ...w.altTitles]);
    if (s) hits.push({ href: `/wiki/series/${w.slug}`, kind: 'Series', title: w.title, note: w.altTitles[0] ?? '', score: s });
  }
  for (const c of getAllCreators()) {
    const s = score([c.name, c.nativeName], true);
    if (s) hits.push({ href: `/wiki/creator/${c.slug}`, kind: 'Creator', title: c.name, note: c.nativeName ?? '', score: s });
  }
  for (const g of getAllGlossaryTerms()) {
    const s = score([g.term, ...(g.aliases ?? [])]);
    if (s) hits.push({ href: `/glossary/${g.slug}`, kind: 'Glossary', title: g.term, note: g.shortDefSource ?? g.shortDef, score: s });
  }
  return hits
    .sort((a, b) => b.score - a.score || kindRank[a.kind] - kindRank[b.kind] || a.title.localeCompare(b.title))
    .slice(0, limit);
}
