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
 * first, then a name the query starts, then any whole-word match.
 */
export function matchReference(q: string, limit = 8): RefHit[] {
  const query = fold(q);
  if (query.length < 2) return [];
  const score = (names: (string | null | undefined)[]) => {
    let best = 0;
    for (const n of names) {
      if (!n) continue;
      const f = fold(n);
      if (f === query) best = Math.max(best, 3);
      else if (f.startsWith(query + ' ') || f.startsWith(query)) best = Math.max(best, 2);
      else if ((' ' + f + ' ').includes(' ' + query + ' ')) best = Math.max(best, 1);
    }
    return best;
  };
  const hits: RefHit[] = [];
  for (const w of getAllWorks()) {
    const s = score([w.title, ...w.altTitles]);
    if (s) hits.push({ href: `/wiki/series/${w.slug}`, kind: 'Series', title: w.title, note: w.altTitles[0] ?? '', score: s });
  }
  for (const c of getAllCreators()) {
    const s = score([c.name, c.nativeName]);
    if (s) hits.push({ href: `/wiki/creator/${c.slug}`, kind: 'Creator', title: c.name, note: c.nativeName ?? '', score: s });
  }
  for (const g of getAllGlossaryTerms()) {
    const s = score([g.term, ...(g.aliases ?? [])]);
    if (s) hits.push({ href: `/glossary/${g.slug}`, kind: 'Glossary', title: g.term, note: g.shortDefSource ?? g.shortDef, score: s });
  }
  return hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, limit);
}
