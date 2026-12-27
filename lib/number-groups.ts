// The numerological shelving system.
//
// Every text on Catzye — article, glossary entry, explainer, wiki page, series —
// is reduced to a single number by its title, and that number is where it lives.
// The category taxonomy (manga, anime, industry) says what a text is about; the
// number says what shape it has. This file is the authority for the second one:
// the twelve groups, what each one means, and how any titled thing is filed.

import {
  destinyNumber,
  heartDesireNumber,
  dreamNumber,
  wordValues,
  getProfile,
  type WordValue,
} from '@/lib/numerology';

// The shelves, in reading order. 1–9 are the cardinal groups; 11, 22 and 33 are
// the master numbers, which are never reduced further and therefore hold the
// small number of titles that refuse to settle.
export const GROUP_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33] as const;
export const CARDINAL_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
export const MASTER_NUMBERS = [11, 22, 33] as const;

export interface NumberGroup {
  n: number;
  /** The shelf's name — what this group of texts is called. */
  shelf: string;
  /** One line, used as a subtitle under the numeral. */
  tagline: string;
  /** What the number stands for and how a title gets here. Never claims the titles share a subject. */
  intro: string;
  /** How to read the texts on this shelf — the instruction to the reader. */
  howToRead: string;
  /** The recurring shape these titles share, phrased as a noun. */
  shape: string;
  /** A title on the shelf that the number does not suit. */
  shadow: string;
  /** Where to begin on the shelf: a worked sum and a few titles really on it. Links as in lib/hub-sections. */
  start: string[];
  /** Verbs the prose composer uses when writing about a text in this group. */
  verbs: string[];
  /** What the number asks of a reader, phrased to complete "it asks you to …". */
  asks: string;
  master?: boolean;
}

export const NUMBER_GROUPS: Record<number, NumberGroup> = {
  1: {
    n: 1,
    shelf: 'The Opening',
    tagline: 'first moves, single authors, and things that had no precedent',
    intro:
      'In numerology 1 stands for beginnings: a single will, a first move, somebody going ahead without waiting to be asked. A title lands here because its letters add up to 1, or to 10 or 100 on the way down, and not because of what it is about.',
    howToRead:
      'Look for the first step in each story and ask who took it alone. It is a good question for some of these titles and a poor one for others, and noticing which is half the interest.',
    shape: 'a first move',
    shadow:
      'The 1 likes a lone hero, and this shelf also holds Karakuri Circus, Kids on the Slope and Kingdom, where nobody gets far without company.',
    verbs: ['opens', 'breaks ground', 'goes first', 'declares'],
    asks: 'notice what had to not exist for this to be possible',
    start: [
      'The shortest sum on the shelf is [I"s](s:is): I is 9 and S is 1, which makes 10, and 10 makes 1. Its hero is a boy who can hardly bring himself to say the first word, so the number is either wrong or teasing him.',
      'For a real beginning, read [Princess Knight](s:princess-knight), Osamu Tezuka’s adventure for girls from 1953, or [A Distant Neighborhood](s:a-distant-neighborhood), in which a middle-aged man wakes up as a schoolboy and is given his own beginning to live through again. [Tokyo Revengers](s:tokyo-revengers) does the same thing with gangs.',
    ],
  },
  2: {
    n: 2,
    shelf: 'The Pairing',
    tagline: 'two names, two markets, and everything negotiated between them',
    intro:
      'The 2 is the number of pairs: partners, rivals, two sides of one bargain. It is rare here for a mechanical reason. Most sums that might have come down to 2 pass through 11 first, and 11 is a master number that is not reduced any further.',
    howToRead:
      'With so few titles, this is the one shelf that can be read from end to end. Take them in pairs and ask what each leaves unsaid about the other.',
    shape: 'a negotiation',
    shadow:
      'Two is supposed to mean harmony. Akagi, about a gambler who relies on nobody but himself, did not get the message.',
    verbs: ['balances', 'negotiates', 'pairs', 'answers'],
    asks: 'find the second party, because there always is one',
    start: [
      '[Aria](s:aria) comes here by the neatest of routes: 1, 9, 9 and 1 make 20, and 20 makes 2. It suits the book, which is about apprentices and the mentors who teach them to row. [Ranma ½](s:ranma-half) suits the number even better, with a hero who is a boy in warm water and a girl in cold.',
      '[March Comes in Like a Lion](s:march-comes-in-like-a-lion) follows a lonely shōgi player and the three sisters who feed him, and [The Promised Neverland](s:the-promised-neverland) sets clever children against the woman who raised them. The best contrast on the shelf is the shortest: [Gyo](s:gyo), Junji Ito’s fish with legs, has the same value as Aria’s quiet canals.',
    ],
  },
  3: {
    n: 3,
    shelf: 'The Telling',
    tagline: 'craft, voice, and the machinery of putting a story across',
    intro:
      'Three is the number of expression: talk, performance, putting something across. Many titles arrive here by way of 12 or 30, and they have nothing else in common that the arithmetic can see.',
    howToRead:
      'Watch how the thing is told before you ask what happens. That is good advice for any manga, but it is the habit this number is meant to encourage.',
    shape: 'an act of telling',
    shadow:
      'The 3 is supposed to be cheerful and sociable. It is also the number of Uzumaki, Homunculus and Goodnight Punpun.',
    verbs: ['expresses', 'renders', 'tells', 'performs'],
    asks: 'watch the technique rather than the plot it is carrying',
    start: [
      '[Nana](s:nana) is the easiest sum to do in your head: 5, 1, 5 and 1 make 12, and 12 makes 3. One of its two heroines sings in a punk band, so for once the number of performance has found a performer. [Glass Mask](s:glass-mask), about rival actresses, and [Bocchi the Rock!](s:bocchi-the-rock), about a guitarist terrified of audiences, share the shelf.',
      'For drawing that tells the story without help, try [Vagabond](s:vagabond) or [Uzumaki](s:uzumaki). For a story about telling stories, [A Drifting Life](s:a-drifting-life) is Yoshihiro Tatsumi’s own account of how a group of young artists tried to make manga for adults.',
    ],
  },
  4: {
    n: 4,
    shelf: 'The Structure',
    tagline: 'schedules, formats, volumes, and the frames that hold everything up',
    intro:
      'Four stands for foundations: order, routine, work done properly. The number is a practical one, and it happens to hold some of the longest-running and most regular series in the reference.',
    howToRead:
      'Look for the pattern underneath, the thing that is the same in every chapter. Several of these titles are built on one, and part of the pleasure is seeing what each artist does inside it.',
    shape: 'a structure',
    shadow:
      'Four is meant to be steady, which does not explain Dr. Slump, where a small robot girl splits the Earth in half for fun.',
    verbs: ['builds', 'holds', 'schedules', 'frames'],
    asks: 'look for the constraint the subject was working inside',
    start: [
      '[K-On!](s:k-on) needs only three letters: 2, 6 and 5 make 13, and 13 makes 4. It is a four-panel comedy, and the Japanese word for that form, [yonkoma](g:yonkoma), adds up to 31 and so makes 4 as well.',
      '[Kochikame](s:kochikame) is the shelf’s best argument for itself, with forty years in a weekly magazine and never an issue missed. [Doraemon](s:doraemon) uses one pattern hundreds of times and keeps finding new jokes in it. If you want a story about foundations in the plain sense, [Cells at Work!](s:cells-at-work) shows a body kept going by people doing their jobs.',
    ],
  },
  5: {
    n: 5,
    shelf: 'The Turn',
    tagline: 'change, escape, and the moment a form stops behaving',
    intro:
      'Five is the restless number, associated with change, travel and people who will not stay put. It is one of the fullest shelves here, which is a matter of letters and nothing else.',
    howToRead:
      'Ask where the story changes direction. A surprising number of well-known series become something else halfway through, and several of them have ended up together.',
    shape: 'a turn',
    shadow:
      'The 5 is not supposed to stand still. Sazae-san, whose family hardly grew a day older in nearly thirty years, is a 5.',
    verbs: ['turns', 'breaks', 'escapes', 'changes'],
    asks: 'ask what was abandoned, and whether it deserved to be',
    start: [
      '[Emma](s:emma) is a short example: 5, 4, 4 and 1 make 14, and 14 makes 5. Its heroine, a maid, leaves London behind her and has to begin again in the countryside.',
      'For stories that turn, read [Vinland Saga](s:vinland-saga), which starts as revenge and becomes an argument against it, or [Attack on Titan](s:attack-on-titan), which moves its whole war to the other side of the sea. For travel, [Galaxy Express 999](s:galaxy-express-999) stops at a new planet in almost every story. For change of the plainest kind, [Maison Ikkoku](s:maison-ikkoku) lets seven years go by and has everyone grow up a little.',
    ],
  },
  6: {
    n: 6,
    shelf: 'The Care',
    tagline: 'audiences, communities, and who a story is responsible to',
    intro:
      'Six is the number of care: home, duty, looking after other people. Titles come here from sums such as 15, 24, 42, 51 and 60.',
    howToRead:
      'Ask who is looking after whom. In a good many of these stories the answer is not the person you would expect.',
    shape: 'an obligation',
    shadow:
      'There is not much tenderness in Blame!, where one man walks through an endless machine city and hardly anyone he meets survives.',
    verbs: ['tends', 'holds', 'answers to', 'protects'],
    asks: 'name the people this was answerable to',
    start: [
      '[X](s:x-clamp) is the shortest title in the reference and needs no adding at all: X is 6. CLAMP’s story is about the end of the world, and about which of the people he loves its hero can protect, so the number is not a bad fit.',
      '[Our Little Sister](s:our-little-sister) could have been written for this shelf: three grown sisters take in a half-sister they have only just met. [Spy x Family](s:spy-x-family) invents a family for a secret mission and then cannot help becoming one. [Saint Young Men](s:saint-young-men) is about sharing a small flat, even if the flatmates are Jesus and the Buddha, and [Goodbye, Eri](s:goodbye-eri) asks what we owe to somebody we are filming while they die.',
    ],
  },
  7: {
    n: 7,
    shelf: 'The Inquiry',
    tagline: 'what is unresolved, unexplained, or deliberately withheld',
    intro:
      'Seven has a reputation for secrets. Numerology gives it to people who study, keep to themselves and want to know what is behind the curtain.',
    howToRead:
      'Read these with an eye for what is held back. Some explain themselves in the end, some never do, and it is worth knowing that a missing answer is sometimes only a missing volume.',
    shape: 'an open question',
    shadow:
      'One-Punch Man is a 7, and has no secret at all. He trained, his hair fell out, and he hits things once.',
    verbs: ['withholds', 'examines', 'questions', 'searches'],
    asks: 'sit with the part that was never explained',
    start: [
      '[Look Back](s:look-back) adds up to 25, and 2 and 5 make 7. It is a single volume about two girls who draw, and its most important scenes have no words in them. [Dandadan](s:dandadan) is a 25 as well, which says a good deal about how much a number can tell you.',
      '[Mushishi](s:mushishi) is the best match on the shelf. Its hero studies creatures that nobody understands and often leaves without having solved anything. [Hunter x Hunter](s:hunter-x-hunter) sends a boy to find a father who does not want to be found, and [I Am a Hero](s:i-am-a-hero) keeps its explanation for the end of the world almost entirely to itself.',
    ],
  },
  8: {
    n: 8,
    shelf: 'The Ledger',
    tagline: 'money, scale, ownership, and who actually decides',
    intro:
      'Eight belongs to power in the material sense: money, rank, scale, getting things done. It is the number numerologists give to people in charge.',
    howToRead:
      'Ask who has the power in each story and what it costs them. It is a fair question for a queen, a ninja or a kitten.',
    shape: 'a reckoning',
    shadow:
      'An 8 is meant to be ambitious, but the robot who runs a café nobody visits in Yokohama Kaidashi Kikō wants only a fine day and a customer.',
    verbs: ['counts', 'commands', 'buys', 'weighs'],
    asks: 'follow the money before you judge the decision',
    start: [
      '[H2](s:h2) is a one-letter sum. The rule counts letters only, so the 2 is ignored, and H is 8. It is a baseball story about two boys, Hiro and Hideo, and two girls, Hikari and Haruka, and their initials explain the title.',
      'For power of the obvious kind, there is [The Rose of Versailles](s:the-rose-of-versailles), about a court on its way to the guillotine, and [Ōoku: The Inner Chambers](s:ooku), which hands the shogunate to women and watches what the office does to them. [Naruto](s:naruto) begins with a boy who wants to be head of his village so that people will have to look at him. For relief, [Chi’s Sweet Home](s:chis-sweet-home) is about someone very small who believes that she is in charge.',
    ],
  },
  9: {
    n: 9,
    shelf: 'The Closing',
    tagline: 'endings, legacies, and what a finished thing leaves behind',
    intro:
      'Nine is the last single digit, so numerology gives it to endings, and to whatever is left when a thing is over.',
    howToRead:
      'Think about how each of these stops, or whether it has. A few of the endings here are famous, and a few of the titles have been running for decades and show no sign of one.',
    shape: 'a completion',
    shadow:
      'If 9 means an ending, One Piece has been taking its time since 1997.',
    verbs: ['completes', 'releases', 'closes', 'hands on'],
    asks: 'work out what survived the ending',
    start: [
      '[Real](s:real) is quickly done: 9, 5, 1 and 3 make 18, and 18 makes 9. It begins where another sports story would finish, after the injury, and asks what is left.',
      '[Ashita no Joe](s:ashita-no-joe) has perhaps the most famous last page in manga, and it is worth reading all twenty volumes to reach it. [Bakuman](s:bakuman) is unusually interesting about endings, because its young artists have to decide how to finish a hit while the magazine would like it to go on. [Barefoot Gen](s:barefoot-gen) starts from the worst of endings and is about the morning after it.',
    ],
  },
  11: {
    n: 11,
    shelf: 'The Signal',
    tagline: 'master number — work that saw something early',
    intro:
      'Eleven is a master number, one of three that are left as they are and never added down. Tradition gives it to visionaries. It is not a rare number here, because 29, 38, 47, 56, 65, 74, 83 and 92 all stop at it.',
    howToRead:
      'Look for characters who see what others miss. It is a habit the number is supposed to encourage, and an enjoyable way to read the detectives, the prodigies and the elves.',
    shape: 'a signal received early',
    shadow:
      'The number promises rare insight, and it is shared by dozens of titles, among them Food Wars! and Makoto-chan.',
    verbs: ['signals', 'intuits', 'arrives early', 'sees'],
    asks: 'remember that nobody noticed this at the time',
    start: [
      '[Mao](s:mao) is an 11 from its three letters alone: 4, 1 and 6. It is Rumiko Takahashi’s story of a girl who can step into another era, and of an exorcist who has been cursed for centuries.',
      '[Hikaru no Go](s:hikaru-no-go) is about a boy who can see a ghost no one else can see, and learns to see the board as well. In [Frieren](s:frieren) an elf understands a friendship only after her friend has died, which is insight arriving late. [Death Note](s:death-note) puts two brilliant people to work reading each other’s minds. And [Nodame Cantabile](s:nodame-cantabile) has a heroine who hears music in a way that her teachers cannot quite correct.',
    ],
  },
  22: {
    n: 22,
    shelf: 'The Edifice',
    tagline: 'master number — the vision that actually got built',
    intro:
      'Twenty-two is the second master number, called the master builder, for people who turn a large idea into something solid. A title has to come to exactly 22 to be kept here, because no other sum in the ordinary range stops at it.',
    howToRead:
      'With only a handful of titles, there is time to consider each one. Ask what was built and whether it stayed up.',
    shape: 'an edifice',
    shadow:
      'Yotsuba&! has the same value as Akira. One of them builds a city and blows it up, and the other builds a cardboard robot.',
    verbs: ['builds', 'realises', 'establishes', 'endures'],
    asks: 'count the years, then count the people',
    start: [
      '[Akira](s:akira) is the shelf’s model sum: 1, 2, 9, 9 and 1. If any manga deserves a number for builders it is this one, with a whole city drawn window by window and then brought down. [Buddha](s:buddha) is Osamu Tezuka building on the same scale with a life instead of a city.',
      '[Touch](s:touch) and [Kaiji](s:kaiji) are the surprises. The first is a baseball romance in which very little is said, and the second is about a gambler in debt who keeps being invited to risk more. [Yotsuba&!](s:yotsuba) is the one to read first, and possibly the one to read last.',
    ],
  },
  33: {
    n: 33,
    shelf: 'The Teaching',
    tagline: 'master number — work that made other work possible',
    intro:
      'Thirty-three is the largest of the master numbers and is known as the master teacher. A title must add up to exactly 33 to stay on it, so very few do.',
    howToRead:
      'Ask what each story wants its reader to understand by the end. Two or three of them would be alarmed by the question.',
    shape: 'a transmission',
    shadow:
      'The number of gentle teachers begins with Berserk.',
    verbs: ['teaches', 'transmits', 'hands down', 'raises'],
    asks: 'trace who learned from this and what they did with it',
    start: [
      '[Berserk](s:berserk) comes to 33 in seven letters, and its lessons are severe. It has taught a generation of artists, all the same: its heavy armour, enormous sword and crowded, inked darkness can be seen in comics and games around the world.',
      '[Kamui Den](s:kamui-den) is the nearest thing here to a real lesson, a long story about class and hunger in feudal Japan by an artist who wanted readers to be angry about it. In [Parasyte](s:parasyte) a boy and the creature living in his hand educate each other. [Orange](s:orange) is about letters from an older self who knows what went wrong, and is written with great care about a friend who may not want to go on living.',
    ],
  },
};

export function getGroup(n: number): NumberGroup {
  return NUMBER_GROUPS[n] ?? NUMBER_GROUPS[9];
}

export function isGroupNumber(n: number): boolean {
  return n in NUMBER_GROUPS;
}

/** Parse a /number/[n] route segment into a valid group number, or null. */
export function parseGroupParam(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && isGroupNumber(n) ? n : null;
}

// ── Filing ───────────────────────────────────────────────────────────────────

/**
 * The value a text is filed under: the Destiny number of its title, master
 * numbers preserved. This is the one rule the whole site is shelved by, so it
 * lives here rather than being recomputed with variations in a dozen places.
 * An empty or letterless title reduces to 0, which is not a shelf; those are
 * filed under 9, the number that absorbs everything.
 */
export function titleValue(title: string): number {
  const n = destinyNumber(title || '');
  return isGroupNumber(n) ? n : 9;
}

export interface TitleNumbers {
  value: number;
  heart: number;
  personality: number;
  /** Per-word values, in title order — the arithmetic printed under a title. */
  words: WordValue[];
  /** The raw Pythagorean sum before reduction. */
  raw: number;
}

/** Every number the reference prints about a title, computed once. */
export function titleNumbers(title: string): TitleNumbers {
  const words = wordValues(title);
  return {
    value: titleValue(title),
    heart: heartDesireNumber(title || ''),
    personality: dreamNumber(title || ''),
    words,
    raw: words.reduce((s, w) => s + w.sum, 0),
  };
}

/** Bucket any titled collection into the twelve groups, preserving input order. */
export function groupByValue<T extends { title: string }>(items: T[]): Map<number, T[]> {
  const map = new Map<number, T[]>();
  for (const n of GROUP_NUMBERS) map.set(n, []);
  for (const item of items) map.get(titleValue(item.title))!.push(item);
  return map;
}

/** The archetype profile a group shares with the rest of the numerology engine. */
export const groupProfile = getProfile;
