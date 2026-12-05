/**
 * The Smithsonian pictures, grouped by the artists who made them.
 *
 * The objects themselves are U.S. public data (data/smithsonian-collection.json,
 * written by scripts/import-smithsonian-collection.ts from Smithsonian Open Access).
 * What lives here is ours: which painters a reader of a manga reference should
 * meet, and a hand-written note on why. The notes are careful about one thing
 * the site's history guide is careful about too — none of these pictures is
 * manga, and the line from them to postwar comics is a story told afterwards.
 *
 * Kept free of data imports so the import script can file objects with it
 * before the data file exists.
 */

export interface CollectionGroup {
  slug: string;
  title: string;
  /** One line, for cards and the meta description. */
  summary: string;
  /** Hand-written HTML, a few short paragraphs. */
  intro: string;
  /** Artists filed here, matched against the museum's romanized name. */
  artists: RegExp;
  related: { learn: string[]; glossary: string[]; creators: string[] };
}

export const COLLECTION_GROUPS: CollectionGroup[] = [
  {
    slug: 'hokusai',
    title: 'Katsushika Hokusai',
    summary:
      'Paintings and prints by the artist whose fifteen-volume Hokusai Manga put the word manga into print — from the largest group of his paintings outside Japan.',
    intro: `<p>Katsushika Hokusai (1760–1849) is the reason the word <em>manga</em> turns up in every history of the medium. His <em>Hokusai Manga</em>, a set of sketchbooks published in fifteen volumes from 1814 (the last appeared after his death), filled page after page with people, animals, gods, waves and faces caught mid-expression. "Manga" there meant something like random or whimsical sketches, not comics.</p>
<p>Charles Lang Freer bought Hokusai paintings in quantity around 1900, and the gallery he gave to the Smithsonian holds one of the largest groups of them anywhere outside Japan. Freer's gift bars the collection from being lent, so these are pictures you can only see in Washington — or here, through the Smithsonian's open-access images. Alongside them are a few of his woodblock prints from Cooper Hewitt, the Smithsonian's design museum: landscapes from the series that made his name with a mass public, printed and sold the way the <em>Hokusai Manga</em> itself was.</p>
<p>What a manga reader will notice is the economy of the line: a figure stated in a few strokes, movement shown by the pose rather than described. It is tempting to call that manga's ancestry. It is better described as a shared interest in the same problem — how much a drawing can leave out and still read at a glance.</p>`,
    artists: /Hokusai/,
    related: {
      learn: ['a-short-history-of-manga', 'how-to-read-classic-manga'],
      glossary: ['manga', 'speed-lines'],
      creators: [],
    },
  },
  {
    slug: 'early-ukiyo-e',
    title: 'The first floating world',
    summary:
      'Hishikawa Moronobu, the Torii, Okumura and Kaigetsudō painters: the seventeenth- and early eighteenth-century artists who made ukiyo-e a trade.',
    intro: `<p><em>Ukiyo-e</em>, pictures of the floating world, began as paintings and book illustrations of Edo's pleasure quarters and theatres in the later seventeenth century. Hishikawa Moronobu (d. 1694) is usually named as the painter who turned it into a recognisable school, and much of his output was for printed books, where text and picture shared the page.</p>
<p>The painters filed here — Moronobu's followers, the Torii and Okumura masters, the Kaigetsudō and Miyagawa studios — worked when one picture often stood for a whole story the viewer already knew: a scene from a play, a famous courtesan, a poem. That habit of drawing for an audience that fills in the narrative is something manga readers still practise every week.</p>`,
    artists: /Hishikawa Mor|Furuyama|Torii|Okumura|Miyagawa|Kaigetsudo|Kawamata|Ishikawa Toyonobu|Tamura Suio|Matabei|Nishikawa Sukenobu/,
    related: {
      learn: ['a-short-history-of-manga'],
      glossary: ['kashihon', 'kamishibai'],
      creators: [],
    },
  },
  {
    slug: 'picture-book-makers',
    title: 'The picture-book makers',
    summary:
      'Kitao Shigemasa, Kitao Masanobu, Kitao Masayoshi and Toriyama Sekien — the illustrators of comic picture books and yokai catalogues.',
    intro: `<p>Late eighteenth-century Edo read <em>kibyōshi</em>, "yellow covers": short comic books in which pictures and text share every page, often satirical, often about the city itself. The Kitao studio illustrated a great many of them. Kitao Masanobu was the pen name under which Santō Kyōden drew; as Kyōden he also wrote, so one person made both the words and the pictures, as a mangaka does. His fellow pupil Kitao Masayoshi, later called Kuwagata Keisai, published books of quick abbreviated drawing that are often cited as a model for Hokusai's sketchbooks.</p>
<p>Toriyama Sekien belongs here for a different reason. His illustrated catalogues of yokai, from 1776 on, gave many of Japan's spirits the faces they still have, and Shigeru Mizuki drew on them when he redrew the yokai for <em>GeGeGe no Kitarō</em> and his own encyclopaedias.</p>
<p>The Freer holds paintings by these artists rather than their books, but the hands are the same.</p>`,
    artists: /Kitao|Kubo Shunman|Toriyama Sekien|Tsukioka Settei|Shiba Kokan/,
    related: {
      learn: ['yokai-and-folklore-in-manga', 'a-short-history-of-manga'],
      glossary: ['yokai', 'gag-manga', 'kaidan'],
      creators: ['shigeru-mizuki'],
    },
  },
  {
    slug: 'actors-and-beauties',
    title: 'Faces of the floating world',
    summary:
      'Katsukawa Shunshō, the Utagawa school, Utamaro and Eishi: actors and beauties drawn so the audience would know exactly who they were.',
    intro: `<p>Katsukawa Shunshō (1726–1792) made his name with actor prints in which a kabuki star could be recognised by his face, not just by his costume and crest. A young Hokusai trained in his studio under the name Shunrō. The Utagawa school, founded by Toyoharu and carried on by Toyokuni and Hiroshige, came to dominate the print market in the nineteenth century.</p>
<p>Their problem is one every character designer knows: a face has to be recognisable across hundreds of pictures, by different hands, at any size. The answer was a stock of stylised features that an audience learned to read — a vocabulary closer to manga's eyes and hair than to a portrait.</p>`,
    artists: /Katsukawa|Utagawa|Kuniyuki|Utamaro|Eishi|Gessai|Gakutei|Hokuga|Hishikawa Sori/,
    related: {
      learn: ['a-short-history-of-manga'],
      glossary: ['bishonen', 'two-point-five-dimensional'],
      creators: [],
    },
  },
  {
    slug: 'hanabusa-itcho',
    title: 'Hanabusa Itchō and comic painting',
    summary:
      'Hanabusa Itchō, a Kanō-trained painter who left the school for humorous scenes of everyday Edo life — and was exiled for his satire.',
    intro: `<p>Hanabusa Itchō (1652–1724) trained in the Kanō school, the official painters of the shogunate, and then spent his career painting what the Kanō did not: street performers, festivals, travellers, people being ridiculous. He was banished to the island of Miyakejima for about a decade, an exile usually connected with his satire, and kept painting there.</p>
<p>A volume of his sketches, published long after his death, became one of the picture books later artists learned from. Comic observation of ordinary people, drawn for the pleasure of recognising them, is the oldest root of the gag manga.</p>`,
    artists: /Itcho/,
    related: {
      learn: ['a-short-history-of-manga'],
      glossary: ['gag-manga', 'boke-and-tsukkomi'],
      creators: [],
    },
  },
  {
    slug: 'more-floating-world',
    title: 'More of the floating world',
    summary:
      'Unsigned and lesser-known ukiyo-e paintings in the Freer: courtesans, actors, festivals and travellers by artists the records do not name.',
    intro: `<p>Much ukiyo-e painting was workshop production, and many of the Freer's pictures carry no signature the museum could attach to a name. They are filed here together with the painters the records name only once or twice.</p>
<p>They are worth browsing for the subjects, which are the subjects of so much later manga: the city at leisure, the theatre, the seasons, the road.</p>`,
    artists: /$^/,
    related: {
      learn: ['a-short-history-of-manga'],
      glossary: ['jidaigeki'],
      creators: [],
    },
  },
];

/**
 * The group an object belongs to: its artist's, if a group names the artist;
 * the catch-all if the museum tags it ukiyo-e; otherwise none, and it is left out.
 */
export function groupForArtist(artist: string | null, ukiyoe: boolean): string | null {
  if (artist) {
    const g = COLLECTION_GROUPS.find((g) => g.artists.test(artist));
    if (g) return g.slug;
  }
  return ukiyoe ? 'more-floating-world' : null;
}
