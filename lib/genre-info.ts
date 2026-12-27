import { getAllWorks, type Work } from '@/lib/education';

export interface GenreInfo {
  slug: string;
  label: string;
  description: string;
  longDescription: string;
  relatedTags: string[];
  notableWorks: string[];
}

export const GENRES: Record<string, GenreInfo> = {
  isekai: {
    slug: 'isekai',
    label: 'Isekai',
    description: 'Stories where a character is transported, reincarnated, or summoned to another world.',
    longDescription: 'Isekai (異世界, "another world") sends its heroes somewhere else, by death and rebirth, by magic or by a summons, usually to a fantasy world that runs like a role-playing game, with levels and skills. Re:Zero makes the journey a torment and That Time I Got Reincarnated as a Slime makes it a pleasure, so the premise says little about the mood.',
    relatedTags: ['isekai', 'reincarnation', 'another world', 'fantasy', 'overpowered', 'transported', 'summoned hero'],
    notableWorks: ["Re:Zero", "That Time I Got Reincarnated as a Slime", "Sword Art Online", "Overlord", "Mushoku Tensei", "My Next Life as a Villainess"],
  },
  shonen: {
    slug: 'shonen',
    label: 'Shōnen',
    description: 'Action-driven stories built on themes of growth, friendship, and surpassing your limits.',
    longDescription: 'Shōnen (少年, "boy") is the label for manga from boys\' magazines, which sell more than any other kind. Many of its series follow a young hero getting better at something, in a fight, on a court or at a drawing board, with friends and rivals to measure the progress.',
    relatedTags: ['shonen', 'action', 'battle', 'power system', 'tournament', 'friendship', 'rivals'],
    notableWorks: ["One Piece", "Demon Slayer", "My Hero Academia", "Jujutsu Kaisen", "Naruto", "Dragon Ball"],
  },
  romance: {
    slug: 'romance',
    label: 'Romance',
    description: 'Stories in which a relationship is the main event, from first crushes to long marriages.',
    longDescription: 'Romance is the heart of girls\' and women\'s manga, but it turns up in every kind of magazine. The series here range from school comedies in which nobody will confess to stories about divorce, illness and middle age.',
    relatedTags: ['romance', 'love', 'school romance', 'slice of life', 'confession', 'relationships', 'shoujo'],
    notableWorks: ["Fruits Basket", "Kaguya-sama: Love is War", "Your Lie in April", "Horimiya", "Skip and Loafer", "Lovely Complex"],
  },
  horror: {
    slug: 'horror',
    label: 'Horror',
    description: 'Ghosts, monsters, bodies that change and people who should not be trusted.',
    longDescription: 'A comic cannot make a noise or jump out at anyone, so horror manga has had to find other ways to frighten: a drawing with too much detail in it, a silence, a page the reader does not want to turn. Junji Ito is the best-known master of it, and Chainsaw Man took its devils into a boys\' magazine.',
    relatedTags: ['horror', 'dark', 'supernatural', 'psychological', 'gore', 'terror', 'junji ito'],
    notableWorks: ["Uzumaki", "Tomie", "Homunculus", "Dorohedoro", "Chainsaw Man", "Shiver"],
  },
  'slice-of-life': {
    slug: 'slice-of-life',
    label: 'Slice of Life',
    description: 'Everyday life, closely watched: school, work, meals, friends and the weather.',
    longDescription: 'Nobody is chosen and nothing needs saving. People go to school, open a bakery, look after a child or learn to camp, and the series stays with them for long enough that small things begin to matter.',
    relatedTags: ['slice of life', 'everyday', 'cozy', 'heartwarming', 'school life', 'daily life', 'iyashikei'],
    notableWorks: ["Yotsuba&!", "Barakamon", "March Comes in Like a Lion", "Laid-Back Camp", "Teasing Master Takagi-san", "Mushishi"],
  },
  sports: {
    slug: 'sports',
    label: 'Sports',
    description: 'Manga driven by athletic competition, training arcs, and the drama of pushing a body to its limits.',
    longDescription: 'A sports manga has to make a reader care about a game they may never have watched, using still pictures. The good ones do it with people: a rival, a coach, a player who has one season left. Slam Dunk is often credited with sending Japanese teenagers to basketball courts, and Haikyu!! with doing the same for volleyball.',
    relatedTags: ['sports', 'competition', 'training', 'volleyball', 'basketball', 'soccer', 'baseball', 'swimming'],
    notableWorks: ["Haikyuu!!", "Slam Dunk", "Blue Lock", "Ao Ashi", "Eyeshield 21", "Kuroko no Basket"],
  },
  mecha: {
    slug: 'mecha',
    label: 'Mecha',
    description: 'Science fiction stories about giant robots and the pilots who control them.',
    longDescription: 'Mecha is the genre of giant robots with people inside them. Mazinger Z set the pattern of the hero in the cockpit, and Evangelion asked what it would do to a child to put one there.',
    relatedTags: ['mecha', 'robot', 'sci-fi', 'giant robot', 'pilot', 'gundam', 'evangelion'],
    notableWorks: ["Neon Genesis Evangelion", "Code Geass", "Gundam", "Gurren Lagann", "Knights of Sidonia", "86"],
  },
  seinen: {
    slug: 'seinen',
    label: 'Seinen',
    description: 'Manga from magazines for adult men, in every genre from farce to tragedy.',
    longDescription: 'Seinen (青年, "young man") describes manga published in magazines targeting adult men. Older readers will wait longer for a story to unfold and do not need its hero to be good, and many of the most admired manga were made for them.',
    relatedTags: ['seinen', 'mature', 'dark', 'psychological', 'adult', 'complex'],
    notableWorks: ["Berserk", "Vinland Saga", "Monster", "Vagabond", "Akira", "Goodnight Punpun"],
  },
};

export function getGenreInfo(slug: string): GenreInfo | null {
  return GENRES[slug] ?? null;
}

export function getAllGenres(): GenreInfo[] {
  return Object.values(GENRES);
}

// Which reference entries a genre page lists, by the fields the entries
// record: the demographic for shonen and seinen, the genre for the rest.
// Mecha and isekai are recorded on no entry, so they list none.
const REFERENCE_MATCH: Record<string, { demographic?: string; genre?: string }> = {
  shonen: { demographic: 'shonen' },
  seinen: { demographic: 'seinen' },
  romance: { genre: 'Romance' },
  horror: { genre: 'Horror' },
  'slice-of-life': { genre: 'Slice of Life' },
  sports: { genre: 'Sports' },
};

/** The wiki series entries filed under a genre, alphabetical. */
export function getGenreWorks(slug: string): Work[] {
  const match = REFERENCE_MATCH[slug];
  if (!match) return [];
  return getAllWorks().filter(
    (w) =>
      (match.demographic !== undefined && w.demographic === match.demographic) ||
      (match.genre !== undefined && w.genres.includes(match.genre)),
  );
}

/** Essays on a genre: those carrying any of its related tags, as the page queries them. */
export function countGenreArticles(slug: string, articles: { tags?: string[] | null }[]): number {
  const tags = new Set(GENRES[slug]?.relatedTags ?? []);
  return articles.filter((a) => (a.tags ?? []).some((t) => tags.has(t))).length;
}
