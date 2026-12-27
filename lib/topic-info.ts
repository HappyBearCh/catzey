// Curated hub content for high-traffic topics (major series, studios, creators).
//
// A /topic/[entity] page is otherwise just an article list. For the handful of
// entities that draw real search demand, an editorial intro + key facts turns
// the page into a genuine hub that can rank for "[series] news" rather than a
// thin archive. Entities without an entry simply render the article list as
// before, so this scales lazily — add entries for whatever starts ranking.

export interface TopicFact {
  label: string;
  value: string;
}

export interface TopicInfo {
  /** Canonical display name (should match the entity string used on articles). */
  name: string;
  /** Alternative spellings that should resolve to this entry. */
  aliases?: string[];
  intro: string;
  facts: TopicFact[];
}

const TOPICS: TopicInfo[] = [
  {
    name: 'One Piece',
    aliases: ['onepiece'],
    intro:
      'One Piece is Eiichiro Oda’s pirate story, running in Weekly Shōnen Jump since 1997 and the best-selling manga there has been. Monkey D. Luffy, whose body stretches like rubber, is looking for a treasure and a crew. Its Final Saga began in July 2022.',
    facts: [
      { label: 'Creator', value: 'Eiichiro Oda' },
      { label: 'Magazine', value: 'Weekly Shōnen Jump' },
      { label: 'Running since', value: '1997' },
      { label: 'Demographic', value: 'Shōnen' },
    ],
  },
  {
    name: 'Jujutsu Kaisen',
    aliases: ['jjk'],
    intro:
      'Jujutsu Kaisen, by Gege Akutami, ran in Weekly Shōnen Jump from 2018 to 2024. A schoolboy swallows a cursed finger, finds a very old and very unpleasant sorcerer living inside him, and is sent to a school for people who fight curses. MAPPA makes the anime.',
    facts: [
      { label: 'Creator', value: 'Gege Akutami' },
      { label: 'Magazine', value: 'Weekly Shōnen Jump' },
      { label: 'Anime studio', value: 'MAPPA' },
      { label: 'Demographic', value: 'Shōnen' },
    ],
  },
  {
    name: 'Chainsaw Man',
    intro:
      'Chainsaw Man is Tatsuki Fujimoto’s series about Denji, a boy with debts, no schooling and a small devil dog, who becomes something with chainsaws for arms. The first part ran in Weekly Shōnen Jump and the second on Shōnen Jump+, ending in March 2026. MAPPA made the anime.',
    facts: [
      { label: 'Creator', value: 'Tatsuki Fujimoto' },
      { label: 'Magazine', value: 'Shōnen Jump+' },
      { label: 'Anime studio', value: 'MAPPA' },
      { label: 'Demographic', value: 'Shōnen' },
    ],
  },
  {
    name: 'Demon Slayer',
    aliases: ['kimetsu no yaiba', 'demon slayer: kimetsu no yaiba'],
    intro:
      'Demon Slayer: Kimetsu no Yaiba, by Koyoharu Gotouge, ran in Weekly Shōnen Jump from 2016 to 2020. Tanjirō Kamado comes home to find his family killed and his sister turned into a demon, and takes up a sword to find a cure for her. The anime is by ufotable.',
    facts: [
      { label: 'Creator', value: 'Koyoharu Gotouge' },
      { label: 'Magazine', value: 'Weekly Shōnen Jump' },
      { label: 'Anime studio', value: 'ufotable' },
      { label: 'Status', value: 'Manga complete' },
    ],
  },
  {
    name: 'My Hero Academia',
    aliases: ['boku no hero academia', 'mha'],
    intro:
      'My Hero Academia, by Kōhei Horikoshi, ran in Weekly Shōnen Jump from 2014 to 2024. Nearly everybody in its world is born with a superpower. Izuku Midoriya is not, but he is given one by the hero he most admires, and has to go to school to learn how to use it.',
    facts: [
      { label: 'Creator', value: 'Kohei Horikoshi' },
      { label: 'Magazine', value: 'Weekly Shōnen Jump' },
      { label: 'Anime studio', value: 'Bones' },
      { label: 'Status', value: 'Manga complete' },
    ],
  },
  {
    name: 'Frieren',
    aliases: ['frieren: beyond journey\'s end', 'sousou no frieren'],
    intro:
      'Frieren: Beyond Journey’s End, written by Kanehito Yamada and drawn by Tsukasa Abe, begins where other fantasies stop. The demon king is dead and the party goes home. The elf Frieren will outlive them all by centuries, and only at a friend’s funeral does it strike her how little she knew him. Madhouse made the anime.',
    facts: [
      { label: 'Creators', value: 'Kanehito Yamada, Tsukasa Abe' },
      { label: 'Magazine', value: 'Weekly Shōnen Sunday' },
      { label: 'Anime studio', value: 'Madhouse' },
      { label: 'Demographic', value: 'Shōnen' },
    ],
  },
  {
    name: 'Spy × Family',
    aliases: ['spy family', 'spy x family'],
    intro:
      'Spy × Family is Tatsuya Endo’s comedy about a spy who needs a wife and child for a mission. The wife is an assassin and the child can read minds. Only the child knows all of this, and she thinks it is wonderful. It has run on Shōnen Jump+ since 2019.',
    facts: [
      { label: 'Creator', value: 'Tatsuya Endo' },
      { label: 'Magazine', value: 'Shōnen Jump+' },
      { label: 'Anime studio', value: 'Wit Studio, CloverWorks' },
      { label: 'Demographic', value: 'Shōnen' },
    ],
  },
  {
    name: 'Blue Lock',
    intro:
      'Blue Lock, written by Muneyuki Kaneshiro and drawn by Yusuke Nomura, shuts three hundred young forwards in a training centre to find out which of them is selfish enough to be the best striker in the world. It has run in Weekly Shōnen Magazine since 2018.',
    facts: [
      { label: 'Creators', value: 'Muneyuki Kaneshiro, Yusuke Nomura' },
      { label: 'Magazine', value: 'Weekly Shōnen Magazine' },
      { label: 'Anime studio', value: 'Eight Bit' },
      { label: 'Demographic', value: 'Shōnen' },
    ],
  },
];

const TOPIC_LOOKUP = new Map<string, TopicInfo>();
for (const t of TOPICS) {
  TOPIC_LOOKUP.set(t.name.toLowerCase(), t);
  for (const alias of t.aliases ?? []) TOPIC_LOOKUP.set(alias.toLowerCase(), t);
}

export function getTopicInfo(entity: string): TopicInfo | undefined {
  const key = entity.trim().toLowerCase();
  // Also accept a URL slug: "blue-lock" for "Blue Lock".
  return TOPIC_LOOKUP.get(key) ?? TOPIC_LOOKUP.get(key.replace(/-/g, " "));
}

/** Every curated hub. Each is prerendered whatever its essay count. */
export function getAllTopicInfo(): TopicInfo[] {
  return TOPICS;
}
