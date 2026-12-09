/**
 * Medical and scientific studies of manga in PubMed, from the National
 * Library of Medicine, written to data/pubmed-studies.json.
 *
 *   npx tsx scripts/import-pubmed-studies.ts          # fetch and write
 *   npx tsx scripts/import-pubmed-studies.ts --check  # fetch and report only
 *
 * Source: PubMed (National Library of Medicine, NIH), through the keyless
 * E-utilities API.
 *
 * PubMed was searched for "manga" in titles (51 records) and the abstracts
 * read. Most are place names — Changa Manga Forest, La Manga del Mar Menor,
 * Manga in Burkina Faso — or the "Manga report" on chiropractic, or the
 * MaNGA algorithm. Kept: journal articles whose findings bear on a page
 * here. Letters and editorials are left out, as are studies that would
 * repeat a panel (a third eye-tracking study; a third and fourth trial of
 * health-education manga).
 *
 * `summary` is ours, one sentence from the abstract, with its figures as
 * the abstract gives them; abstracts are not reproduced. The script checks
 * each record's title against `expect`.
 */

import fs from 'fs';
import path from 'path';

const OUT = path.join(process.cwd(), 'data', 'pubmed-studies.json');
const CHECK = process.argv.includes('--check');

type Link = { kind: 'learn' | 'glossary' | 'series' | 'collection' | 'creator'; slug: string };

const PICKS: Record<string, { expect: string; summary: string; links: Link[] }> = {
  '42331604': {
    expect: "Smoking depictions in the manga 'ONE PIECE'",
    summary: 'Counting panels in volumes 1–110, smoking appears in 4.7% of them and declines over the 27 years; Sanji, the one smoker among the ten core characters, accounts for 54% of the 5,076 smoking panels.',
    links: [{ kind: 'series', slug: 'one-piece' }],
  },
  '31364585': {
    expect: 'A tuberculosis outbreak at an insecure, temporary housing facility, manga caf',
    summary: 'Traces a 2016–17 tuberculosis outbreak from a woman who had lived for a year in a Tokyo manga café — studied as the makeshift housing such cafés became.',
    links: [{ kind: 'glossary', slug: 'manga-cafe' }],
  },
  '24213739': {
    expect: "wheelchair basketball in Inoue Takehiko's REAL",
    summary: 'Reads Takehiko Inoue’s REAL as a sports manga that departs from the genre’s able-bodied heroes, and asks how it draws disability and masculinity.',
    links: [
      { kind: 'series', slug: 'real' },
      { kind: 'learn', slug: 'disability-and-illness-in-manga' },
    ],
  },
  '21660790': {
    expect: 'Internet-based survey on medical manga in Japan',
    summary: 'Counts 173 medical manga published in Japan by 2008 — a steady trickle after Osamu Tezuka’s first in 1970, then a rapid rise from the mid-1980s; most of their heroes are doctors.',
    links: [
      { kind: 'series', slug: 'black-jack' },
      { kind: 'learn', slug: 'disability-and-illness-in-manga' },
    ],
  },
  '31919708': {
    expect: 'Self-Injury in Japanese Manga: A Content Analysis',
    summary: 'Forty scenes of self-injury in fifteen slice-of-life manga (2000–2017) mostly repeat the stereotype of a young girl cutting to cope, with friends supportive and parents not.',
    links: [{ kind: 'learn', slug: 'disability-and-illness-in-manga' }],
  },
  '20125056': {
    expect: 'Implied motion because of instability in Hokusai Manga',
    summary: 'In brain scans, Hokusai Manga figures caught in unstable, straining postures activated the brain’s motion-sensitive visual cortex, though the pictures do not move.',
    links: [{ kind: 'collection', slug: 'hokusai' }],
  },
  '26863665': {
    expect: 'Manga Vectorization and Manipulation with Procedural Simple Screentone',
    summary: 'A method for turning scanned manga into resolution-free vector art, detecting screentone and rebuilding simple patterns procedurally.',
    links: [
      { kind: 'glossary', slug: 'screentone' },
      { kind: 'learn', slug: 'screentone-hatching-and-black-and-white-art' },
    ],
  },
  '37267131': {
    expect: 'Shading-Guided Manga Screening From Reference',
    summary: 'Screening — laying screentone onto line art — is still costly hand work; this method learns it from a reference page and the artist’s shading.',
    links: [
      { kind: 'glossary', slug: 'screentone' },
      { kind: 'learn', slug: 'screentone-hatching-and-black-and-white-art' },
    ],
  },
  '42234622': {
    expect: 'Manga reading on paper vs. digital devices',
    summary: 'An MRI study of whether reading the first half of a manga story on paper rather than on a tablet changes how the brain takes in the second half — a test of why paper is reported to aid comprehension.',
    links: [{ kind: 'learn', slug: 'how-manga-went-digital' }],
  },
  '31621514': {
    expect: 'Depictions of Tobacco and Alcohol Use in Contemporary Japanese Sh',
    summary: 'Many characters in a sample of shōnen manga smoke and drink, especially adult men and “good” characters, though chapters from 2011–16 show less smoking than the same series’ early chapters.',
    links: [{ kind: 'glossary', slug: 'shonen' }],
  },
  '41527716': {
    expect: 'Substance use depictions in top-selling Sh',
    summary: 'Compares substance use in 500 randomly chosen chapters of top-selling shōnen and seinen manga.',
    links: [
      { kind: 'glossary', slug: 'shonen' },
      { kind: 'glossary', slug: 'seinen' },
    ],
  },
  '25059843': {
    expect: 'Serial changes of humor comprehension for four-frame comic Manga',
    summary: 'Brain scans follow a four-panel gag frame by frame: activity moves with the setup and the turn, and the punch line lights the medial prefrontal cortex.',
    links: [{ kind: 'glossary', slug: 'yonkoma' }],
  },
  // Found by a second search: anime, Pokémon, otaku, cosplay, Tezuka,
  // "Japanese comics/animation" (222 records, most on Pokémon GO; the
  // 1997 Pokémon seizure studies have no page here to sit on).
  '42074379': {
    expect: 'Factors Associated with Depression Between "Otaku" and "Non-Otaku" College Students in Korea',
    summary: 'Among 206 Korean college students, those who scored as otaku reported less depression than the rest, even after allowing for self-esteem, stress and money.',
    links: [{ kind: 'glossary', slug: 'otaku' }],
  },
  '40405800': {
    expect: 'The distinct internet addiction of otaku',
    summary: 'An online survey of 1,115 people in Japan found otaku more inclined than others to problematic internet use and pessimistic thinking, and reporting less social support.',
    links: [{ kind: 'glossary', slug: 'otaku' }],
  },
  // Found by a third search: every series title in title or abstract,
  // alongside manga, anime or comics (most hits are the plain words).
  '42028720': {
    expect: 'Naruto Run in Children',
    summary: 'Eight unrelated children seen at a child-neurology clinic ran with the posture of the anime’s Naruto — all of them watched it — and doctors are warned it is a cultural meme, not a gait disorder, so as to avoid needless tests.',
    links: [{ kind: 'series', slug: 'naruto' }],
  },
  '42718548': {
    expect: 'Dual Reproduction of Characters and Abjection in Manga Dragon Ball',
    summary: 'Reads Toriyama’s characters as vessels for shape-shifting ink lines that multiply without sex — a grotesque proliferation the muscular battles cover over.',
    links: [{ kind: 'series', slug: 'dragon-ball' }],
  },
  '20527294': {
    expect: 'Drugs and pharmaceutical episodes in "Sazae-San"',
    summary: 'Counts 111 Sazae-san strips from 1945–74 that mention drugs: pharmacies and disinfectants early on, environmental problems, food additives and farm chemicals later.',
    links: [{ kind: 'series', slug: 'sazae-san' }],
  },
  '42693376': {
    expect: 'Seinto Oniisan',
    summary: 'A philosophical proposal for a humor therapy, drawing on Erich Fromm, that would use the anime of Saint Young Men as one of its texts.',
    links: [{ kind: 'series', slug: 'saint-young-men' }],
  },
  // A fourth search, for creators' names, found mostly namesakes and
  // studies of anime films; one bears on a creator's page.
  '42932081': {
    expect: 'Film as Ethical Experience in Engineering Education',
    summary: 'Engineering master’s students in Sweden watched Hayao Miyazaki’s The Wind Rises and wrote 76 reflections on the ethical questions it raised; the study sorts their engagement into three modes.',
    links: [{ kind: 'creator', slug: 'hayao-miyazaki' }],
  },
  // From the second (anime) search, read again against the glossary.
  '23015794': {
    expect: 'Framing attention in Japanese and american comics',
    summary: 'Comparing panels, American comics frame whole scenes as often as single characters, while manga panels pick out individual characters and parts of a scene — read as a cultural difference in where attention goes.',
    links: [{ kind: 'glossary', slug: 'panel' }],
  },
  '42087251': {
    expect: 'Factors influencing anime-generated parasocial relationships',
    summary: 'A systematic review of what leads viewers to form one-sided emotional bonds with anime characters, and of the theories used to explain them.',
    links: [{ kind: 'glossary', slug: 'waifu' }],
  },
  '41333306': {
    expect: 'Anime tourists traveling to Japan',
    summary: 'Chinese anime tourists in Japan, studied by survey, interview and observation, are young and well educated; their pilgrimages are symbolic and ritualized, and shared feeling forms in five stages.',
    links: [{ kind: 'glossary', slug: 'seichi-junrei' }],
  },
  '36158100': {
    expect: 'Does anime, idol culture bring depression',
    summary: 'In a survey of 300 people, identifying with anime, idol or hip-hop culture went with more anxiety, aggression and depressive symptoms, fashion and sports identities did not, and perceived reputation carried much of the effect.',
    links: [{ kind: 'glossary', slug: 'idol' }],
  },
  // A fifth search, by glossary term (kawaii, yaoi/boys' love, webtoon,
  // kamishibai, light novel, doujinshi, isekai and others).
  '29902228': {
    expect: 'Loving the love of boys: Motives for consuming yaoi media',
    summary: 'An online survey of 724 yaoi readers — 58% of them men — measures nine motives for reading it, building a questionnaire on earlier interview research.',
    links: [
      { kind: 'glossary', slug: 'yaoi' },
      { kind: 'glossary', slug: 'boys-love' },
    ],
  },
  '39849633': {
    expect: "Boy's love fans versus non-fans",
    summary: 'A survey of young women in boys’ love fandom finds diverse sexual orientations and psychological genders among them, and a brain-imaging study compares fans’ and non-fans’ responses to BL and heterosexual images.',
    links: [{ kind: 'glossary', slug: 'boys-love' }],
  },
  '39035797': {
    expect: 'Work Environment and Depressive Symptoms of Webtoon Writers',
    summary: 'Surveying 312 Korean webtoon writers finds long hours, heavy workloads, little control over their work, hostile reader comments, and a high rate of depressive symptoms.',
    links: [{ kind: 'glossary', slug: 'webtoon' }],
  },
  '42535498': {
    expect: 'Association of Malicious Comments and Mental Health in Webtoon Creators',
    summary: 'Paid Korean webtoon creators who had received malicious comments — about their work or about them — were more likely to have a diagnosed psychiatric disorder.',
    links: [{ kind: 'glossary', slug: 'webtoon' }],
  },
  '35189739': {
    expect: 'The Kamishibai theatre in work with children with intellectual disability',
    summary: 'Argues that kamishibai, the illustrated-board storytelling, is a strong method for teaching children with intellectual disabilities, and looks at the teacher’s role in it.',
    links: [{ kind: 'glossary', slug: 'kamishibai' }],
  },
  // A sixth search: the cognitive study of comics, by panel, layout,
  // motion lines and sound words.
  '40179483': {
    expect: 'The influence of writing systems on comics layouts',
    summary: 'Across 1,030 comics from 144 countries, page layouts read in the direction of their writing system — but manga go further, favouring right-to-left “S-paths” and stacked vertical columns more than writing direction alone explains.',
    links: [
      { kind: 'glossary', slug: 'right-to-left-reading' },
      { kind: 'learn', slug: 'how-to-read-manga-right-to-left' },
    ],
  },
  '42205590': {
    expect: 'The properties of panels in global comics',
    summary: 'Counting 76,000 panels in 1,030 comics from 144 countries, panel count and size vary with drawing style, region, language and year, but everywhere the trade-off holds: the fewer panels on a page, the bigger they are.',
    links: [{ kind: 'glossary', slug: 'panel' }],
  },
  '37313037': {
    expect: 'Point-of-view in a cross-cultural analysis of comics',
    summary: 'In over 300 comics from Asia, Europe and the United States, more manga than other comics use panels shown from a character’s own point of view, as their reputation for “subjective” storytelling predicts — though Chinese, French and American comics use many too.',
    links: [{ kind: 'glossary', slug: 'panel' }],
  },
  '38144414': {
    expect: 'Background check: cross-cultural differences in the spatial context of comic scenes',
    summary: 'Japanese and Chinese comics leave the setting of a scene more implicit than American or Spanish ones; Russian comics follow the manga pattern and Nigerian ones the American.',
    links: [{ kind: 'glossary', slug: 'panel' }],
  },
  '25601006': {
    expect: 'The notion of the motion: the neurocognition of motion lines',
    summary: 'Readers looked at comic panels with normal motion lines for less time than at panels with none or with lines reversed, and brain responses told the missing and the wrong lines apart.',
    links: [{ kind: 'glossary', slug: 'speed-lines' }],
  },
  '39803172': {
    expect: 'Are We Moving Too Fast?: Representation of Speed in Static Images',
    summary: 'Three experiments compare how fast trailing motion lines, lines replacing a moving part and streaked backgrounds make a mover seem; the cues differ, and experience reading manga shifts the result.',
    links: [{ kind: 'glossary', slug: 'speed-lines' }],
  },
  '35242304': {
    expect: 'Japanese sound-symbolic words in global contexts',
    summary: 'Follows Japanese sound and mimetic words from modern poetry to manga, the trouble of translating them, and the hybrid onomatopoeia they have bred in comics around the world.',
    links: [{ kind: 'glossary', slug: 'onomatopoeia' }],
  },
  // A seventh search: fan fiction, anime tourism, yokai, VTubers, shōnen and shōjo.
  '43153930': {
    expect: 'Fandom involvement, pilgrimage experience, and anime tourism motivation',
    summary: 'Among 655 anime tourists surveyed in Japan, different kinds of fandom — enthusiastic viewing, active fan behaviour, emotional empathy, self-described otaku level — went with different reasons for travelling.',
    links: [{ kind: 'glossary', slug: 'seichi-junrei' }],
  },
  '40127239': {
    expect: 'Analysis of the Morphology of Female Characters',
    summary: 'Reads the ten female yokai of The Illustrated Night Parade of a Hundred Demons — Yamauba, Jorōgumo, Yuki-onna, Rokurokubi and others — half beautiful, half fearsome, as reflections of anxieties about women.',
    links: [{ kind: 'glossary', slug: 'yokai' }],
  },
  '33041422': {
    expect: "Amabie's revival during Covid-19",
    summary: 'How Amabie, a little Edo-period yokai from Kyushu, was revived during the Covid-19 pandemic as a mascot and an icon of protection.',
    links: [{ kind: 'glossary', slug: 'yokai' }],
  },
  '27540773': {
    expect: 'Fight for Your Right to Fruit',
    summary: 'A randomized study of 263 North Carolina middle-schoolers tested a manga comic promoting fruit against a newsletter carrying the same message.',
    links: [{ kind: 'glossary', slug: 'educational-manga' }],
  },
  '24844530': {
    expect: 'Internet-based cognitive behavioral therapy (iCBT) program in Manga format',
    summary: 'A randomized controlled trial of an online cognitive behavioral therapy course told in manga, for 762 Japanese office workers with mild depressive symptoms.',
    links: [{ kind: 'glossary', slug: 'educational-manga' }],
  },
};

export interface PubmedStudy {
  id: string;
  title: string;
  authors: string[];
  year: number;
  source: string;
  summary: string;
  url: string;
  links: Link[];
}

const unescape = (s: string) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&amp;/g, '&');

async function main() {
  const ids = Object.keys(PICKS);
  const res = await fetch(
    `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(',')}&retmode=json&tool=catzye-data-import`,
  );
  if (!res.ok) throw new Error(`PubMed answered ${res.status}`);
  const result = (await res.json()).result;
  const out: PubmedStudy[] = [];
  for (const id of ids) {
    const r = result[id];
    if (!r) throw new Error(`${id}: not returned`);
    // PubMed brackets a title translated into English and keeps any quotes
    // an author wrapped the whole title in; the panel quotes titles itself.
    // Japanese script in a title can reach the summary as empty brackets: "()".
    const title = unescape(r.title)
      .replace(/\s*\(\s*\)/g, '')
      .replace(/\.$/, '')
      .replace(/^\[(.*)\]$/, '$1')
      .replace(/^"(.*)"$/, '$1')
      .replace(/\.$/, '');
    if (!title.includes(PICKS[id].expect)) throw new Error(`${id}: title is now "${title}"`);
    out.push({
      id,
      title,
      authors: (r.authors ?? []).filter((a: { authtype: string }) => a.authtype === 'Author').map((a: { name: string }) => a.name),
      year: Number(String(r.pubdate).slice(0, 4)),
      source: r.fulljournalname ?? r.source,
      summary: PICKS[id].summary,
      url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
      links: PICKS[id].links,
    });
    console.log(`${id} ${String(r.pubdate).slice(0, 4)} ${title.slice(0, 80)}`);
  }
  out.sort((a, b) => b.year - a.year);
  if (CHECK) return;
  const doc = {
    source: 'PubMed, National Library of Medicine (NIH)',
    retrieved: new Date().toISOString().slice(0, 10),
    studies: out,
  };
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`wrote ${path.relative(process.cwd(), OUT)}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
