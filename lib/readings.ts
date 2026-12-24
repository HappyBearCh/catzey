import readings from '@/data/readings.json';

/** The kinds of entry that carry a written note, keyed as in data/readings.json. */
export type ReadingFile = keyof typeof readings;

/** The note written for one entry's numbers, if it has one. */
export function writtenReading(file: ReadingFile, slug: string): string | undefined {
  return (readings[file] as Record<string, string>)[slug];
}
