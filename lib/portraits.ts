import data from '@/data/wikidata-portraits.json';

/** A freely licensed portrait from Wikimedia Commons (scripts/import-wikidata-portraits.ts). */
export interface Portrait {
  qid: string;
  file: string;
  thumb: string;
  width: number;
  height: number;
  page: string;
  artist: string;
  license: string;
  licenseUrl: string | null;
}

const PORTRAITS = (data as { creators: Record<string, Portrait> }).creators;

export function getPortrait(slug: string): Portrait | null {
  return PORTRAITS[slug] ?? null;
}
