import { injectReading } from '@/lib/numerologize';
import { writtenReading } from '@/lib/readings';

export interface StandaloneGuide {
  slug: string;
  /** When the guide was first published (YYYY-MM-DD). */
  publishedAt: string;
  title: string;
  subtitle: string;
  readingTime: number;
  body: string;
}

const STANDALONE_GUIDES: StandaloneGuide[] = [
  {
    slug: 'how-to-start-reading-manga',
    publishedAt: '2026-06-11',
    title: 'How to Start Reading Manga: A Complete Beginner\'s Guide',
    subtitle: 'What to pick, how to turn the pages, and where to read without breaking the law',
    readingTime: 3,
    body: `
<p>Starting manga is easy, and choosing where to start is not. There are thousands of series, some of them a hundred volumes long, and everyone you ask will recommend their own favourite. This guide gives you enough to choose one book, read it comfortably and know what to look for next.</p>

<h2>Which way to read</h2>
<p>Hold the book with the spine on your right and begin at what looks like the back. Read each page from the top right corner to the bottom left. The balloons inside a panel follow the same rule, so the one further to the right normally comes first. Most translated volumes carry a small diagram for people who open them at the wrong end.</p>
<p>It feels odd for a few pages. After a chapter or two most readers stop noticing. If you do lose your way, look for the balloon that answers the one you have just read, and the order usually becomes clear. Korean webtoons are different: they run straight down the screen.</p>

<h2>Choose by what you already like</h2>
<p>Forget the lists of the greatest manga for the moment. Think of the last book or series you enjoyed, and start near it. All of these are complete unless marked.</p>
<ul>
<li><strong>Adventure with a real plot:</strong> <em>Fullmetal Alchemist</em>, 27 volumes. Two brothers try to undo a terrible mistake. The story knows where it is going and gets there.</li>
<li><strong>Action, quickly:</strong> <em>Demon Slayer</em>, 23 volumes that read fast. It is simple and striking, and it is fairly bloody.</li>
<li><strong>A thriller:</strong> <em>Monster</em>, 18 volumes. A surgeon saves a boy, and years later begins to find out whom he saved.</li>
<li><strong>Romance and family:</strong> <em>Fruits Basket</em>, 23 volumes. It starts as a comedy about people who turn into animals and becomes something much more serious.</li>
<li><strong>Something gentle:</strong> <em>Yotsuba&amp;!</em>, still appearing slowly. A small girl finds out about swings, cicadas and air conditioning.</li>
<li><strong>One evening only:</strong> <em>Look Back</em>, a single volume about two girls who draw.</li>
</ul>

<h2>Read two volumes before you judge</h2>
<p>A first volume has a lot to do. It must introduce the people, explain the rules and catch the attention of a magazine’s readers, all in a hurry. Many good series settle down only in the second. If you are bored after two, stop. Nobody is keeping score, and there is plenty more.</p>
<p>For the same reason, leave the very long series for later. Beginning with a hundred volumes makes reading feel like a debt.</p>

<h2>What the labels mean</h2>
<p>You will see four Japanese words on shop shelves: <em>shōnen</em>, <em>shōjo</em>, <em>seinen</em> and <em>josei</em>. They mean boys, girls, men and women, and they describe the magazine in which a story first ran. They are not a rule about who may read it, and they say less about the contents than you would expect. For that, look at the age rating and the first few pages.</p>

<h2>Where to read legally</h2>
<ul>
<li><strong>Libraries.</strong> Many have a manga shelf, and many lend e-books as well. This is the cheapest way to find out what you like.</li>
<li><strong>Manga Plus,</strong> from the publisher Shueisha, offers the opening and the newest chapters of its current series free.</li>
<li><strong>The Shonen Jump app,</strong> from Viz Media, opens a large back catalogue for a small monthly fee. It was $3.99 in the United States when this page was last checked.</li>
<li><strong>Bookshops,</strong> new and second-hand. Older series are often sold in thicker volumes that hold two or three of the originals, which costs less per page.</li>
</ul>
<p>Sites that offer everything for nothing are usually unlicensed, and the artist receives nothing from them.</p>

<h2>How long it takes</h2>
<p>A volume of about two hundred pages takes most people less than an hour, and an action series less than that. Reading quickly the first time is no sin. But if a page is beautiful, or confusing, go back to it. The drawings carry at least half of the story, and beginners tend to read the balloons and skip the rest.</p>

<h2>After the first one</h2>
<p>Look at the name on the cover. Following an artist is a more reliable method than following a genre: whoever liked <em>Fullmetal Alchemist</em> has a good chance of liking <em>Silver Spoon</em>, although one is about alchemy and the other about cows. The <a href="/wiki">reference section</a> lists what each artist has done and suggests an order.</p>
    `,
  },
  {
    slug: 'what-is-isekai',
    publishedAt: '2026-06-11',
    title: 'What Is Isekai? The Complete Guide to the Genre',
    subtitle: 'What the word means, why there is so much of it, and which ones to try',
    readingTime: 3,
    body: `
<p>Isekai (異世界) means “another world”. As a label it covers stories in which somebody from an ordinary life, most often in present-day Japan, arrives in a different one and has to live there. The arrival may be by magic, by summons, or, notoriously, by being hit by a lorry.</p>

<h2>An old idea with a new name</h2>
<p>Alice went down a rabbit hole and Dorothy was carried off by a storm. In the Japanese tale of Urashima Tarō a fisherman visits a palace under the sea and comes home to find that centuries have passed. Manga used the idea long before it had a label. In <em>Fushigi Yūgi</em> a schoolgirl is drawn into a book, in <em>Magic Knight Rayearth</em> three are summoned to save a kingdom, and in <em>Inuyasha</em> one falls down a well into the age of civil wars.</p>
<p>Most of those heroines wanted to go home. That is the clearest difference from the modern kind, in which the hero has often died, cannot go back and does not much want to.</p>

<h2>Where the modern kind came from</h2>
<p>In 2004 a Japanese website called Shōsetsuka ni Narō, “Let’s Become a Novelist”, began to let anyone post fiction. Readers ranked what they liked, writers saw what was popular and wrote more of it, and a shared set of conventions grew up very fast. The other world resembles a fantasy video game. The hero has levels and skills, sometimes on a floating screen, and one unfair advantage.</p>
<p>Publishers turned the favourites into light novels, and manga and anime followed. <em>Re:Zero</em>, <em>Mushoku Tensei</em> and <em>That Time I Got Reincarnated as a Slime</em> all travelled that road.</p>

<h2>The main varieties</h2>
<ul>
<li><strong>Summoned.</strong> A kingdom in trouble calls for a hero and gets a schoolboy.</li>
<li><strong>Reincarnated.</strong> Someone dies and is born again, with an adult’s memories in a baby’s body. In <em>That Time I Got Reincarnated as a Slime</em> the new body is a blob.</li>
<li><strong>The villainess.</strong> A woman wakes up inside a romance game or novel as the rival who is due to be exiled or executed, and sets about changing the plot. Many of the wittiest examples are of this type.</li>
<li><strong>The quiet life.</strong> The hero ignores the demon king and opens a farm, a restaurant or a chemist’s shop.</li>
<li><strong>Going the other way.</strong> A creature from the fantasy world has to manage in ours, where nobody is impressed and the rent is due.</li>
</ul>
<p>Stories about people trapped in a video game, such as <em>Sword Art Online</em>, are usually shelved nearby, though strictly nobody in them has left this world.</p>

<h2>Why it is popular</h2>
<p>The obvious answer is wish fulfilment, and it is partly right. The hero is given a second chance in a place where effort is always rewarded, and visibly so, with numbers. That appeals to people whose real work is not like that.</p>
<p>There is also a practical reason. A newcomer needs everything explained, so the reader can be told how the world works without anyone behaving strangely. And because the audience knows the conventions by heart, a writer can begin the joke, or the horror, on the first page.</p>

<h2>The usual complaints</h2>
<p>Many isekai are alike. The hero is too strong to be in danger, the girls admire him for very little, and the world has the same inn in it as the last one. Some treat slavery as a convenience, which has rightly been criticised. The better series notice these habits and do something about them.</p>

<h2>Which to try</h2>
<ul>
<li><strong><em>That Time I Got Reincarnated as a Slime</em></strong> is the friendliest. Its hero prefers negotiation, and a good part of the story is about building a town.</li>
<li><strong><em>Re:Zero</em></strong> is the harshest. Its hero returns to an earlier moment each time he dies, remembers every death, and cannot tell anyone.</li>
<li><strong><em>Mushoku Tensei</em></strong> follows a whole life from birth and takes its world seriously. Its hero behaves badly towards women and girls, especially early on, and many readers give up for that reason.</li>
<li><strong><em>Inuyasha</em></strong> is for readers who would like a door that opens both ways.</li>
</ul>
    `,
  },
  {
    slug: 'new-to-one-piece',
    publishedAt: '2026-06-14',
    title: "New to One Piece? Your Complete Starting Guide",
    subtitle: 'How to begin, how far to read before deciding, and whether to watch it instead',
    readingTime: 3,
    body: `
<p><em>One Piece</em> has been running since 1997 and has passed 1,100 chapters. It is the best-selling manga there has ever been, and it is still not finished. That is a lot to stand in front of. The good news is that it was written for twelve-year-olds buying a magazine on a Monday, and it is very easy to start.</p>

<h2>What it is about</h2>
<p>Monkey D. Luffy, a cheerful boy whose body has turned to rubber, wants to be King of the Pirates. To manage it he has to find One Piece, the treasure left behind by the last person to hold the title. First he needs a ship and a crew. He collects people one at a time, a swordsman, a navigator, a liar, a cook, and each brings a dream and an old injury.</p>
<p>Pirates here are not quite pirates. Luffy’s crew hardly ever rob anyone. They arrive on an island, find out who is making the people there miserable, and hit him. Behind that simple pattern a much bigger story is being put together, about a government that has removed a hundred years from the history books.</p>

<h2>Read it or watch it?</h2>
<p>Read it, if you can. The manga moves quickly. The television series has followed close behind since 1999, and to avoid overtaking the original it stretches its scenes, so that in the later parts an episode may cover less than one chapter. It has fine music and voices, and from the Wano story onwards it looks splendid. Many people read the manga and look up the great moments afterwards.</p>
<p>The live-action series on Netflix, which began in 2023, retells the opening in a few hours. It changes some things and is a perfectly good way of finding out whether you like the company.</p>

<h2>Where to stop and decide</h2>
<p>Give it until the end of Arlong Park, which is chapter 95, in the eleventh volume. This is the story of Nami, the navigator, and of why she has been stealing. Before it <em>One Piece</em> is a funny adventure with good fights. After it you know what the author is able to do to you. If you reach that point and feel nothing, the rest will probably not change your mind.</p>

<h2>Can the early parts be skipped?</h2>
<p>It is a bad idea. They are the simplest chapters and among the best loved, and Eiichiro Oda has a long memory. A person seen once, or a remark that sounded like a joke, may matter hundreds of chapters later. Skipping also spoils the main pleasure, which is having known these people for a long time.</p>
<p>What you may do is read fast. Some of the later battles involve dozens of fighters, and nobody will examine you on all of them.</p>

<h2>What may put you off</h2>
<ul>
<li><strong>The drawing.</strong> Faces are rubbery, noses are enormous and pages are crowded. It is deliberate, and it grows on people.</li>
<li><strong>The women’s figures,</strong> which become more and more improbable as the series goes on.</li>
<li><strong>The crying.</strong> Everyone in <em>One Piece</em> cries with the whole face. You may find this ridiculous until you are doing it.</li>
<li><strong>The length.</strong> The middle has slow stretches, and the Dressrosa story is the one most often called too long.</li>
</ul>

<h2>A sensible way to go on</h2>
<p>Think of it as several series in a row. The first hundred chapters gather the crew. The Alabasta story, which follows, is a complete adventure with a beginning and an end. Water Seven and Enies Lobby, somewhat later, are the part many readers love most. There is a jump of two years at about the halfway point, which makes a natural place for a rest. Stop between stories, not in the middle of one, and come back when you miss them.</p>

<h2>Where to find it</h2>
<p>Shueisha’s Manga Plus carries the opening and the newest chapters free. Viz Media’s Shonen Jump app has everything for a monthly fee, and that is much the cheapest way to read a series of this size. In print, the English editions that put three volumes into one save both money and shelf. Libraries often have them.</p>
    `,
  },
  {
    slug: 'new-to-jujutsu-kaisen',
    publishedAt: '2026-06-14',
    title: 'New to Jujutsu Kaisen? Everything You Need to Know',
    subtitle: 'The story, the terms worth knowing first, and the order to read or watch it in',
    readingTime: 3,
    body: `
<p><em>Jujutsu Kaisen</em>, by Gege Akutami, ran in <em>Weekly Shōnen Jump</em> from 2018 to 2024 and is complete in 30 volumes. It is a battle manga with monsters, a school and a hero with a kind heart, which sounds familiar, and it is a good deal darker and stranger than that suggests.</p>

<h2>What it is about</h2>
<p>Yuji Itadori is a schoolboy with a good nature and extraordinary strength. To save his friends from a monster he swallows a dried human finger. It belonged to Ryomen Sukuna, the worst sorcerer in history, and Sukuna wakes up inside him. By law Yuji ought to be executed at once. He is offered a delay: first he must find and eat the other nineteen fingers, so that Sukuna can be destroyed along with him.</p>
<p>He is sent to a school in Tokyo for people who fight curses, with two classmates, the serious Megumi Fushiguro and the not at all serious Nobara Kugisaki, and a teacher, Satoru Gojo, who is the strongest sorcerer alive and knows it.</p>

<h2>Five terms to know</h2>
<ul>
<li><strong>Curse.</strong> A monster formed from human fear, anger and regret. Places where people are unhappy, such as schools and hospitals, produce more of them.</li>
<li><strong>Cursed energy.</strong> The same bad feeling used on purpose, as fuel.</li>
<li><strong>Technique.</strong> The particular ability a sorcerer is born with. Most are odd, and all have limits.</li>
<li><strong>Domain expansion.</strong> A sorcerer’s strongest move: a closed space in which the technique cannot miss.</li>
<li><strong>Binding vow.</strong> A promise that makes one power stronger by giving up something else. Telling an enemy how your technique works is one example, which is a neat excuse for all the explaining.</li>
</ul>
<p>You need not follow every detail. Later fights are explained at such length that many devoted readers admit to being lost, and the outcome is usually plain from the drawings.</p>

<h2>What sets it apart</h2>
<p>It is not a safe story. Important people die suddenly, sometimes without a speech, and being good or popular does not protect them. Yuji does not dream of becoming the greatest. He wants people to have a proper death, and the series goes on testing how much that wish can cost.</p>
<p>Akutami enjoys horror films and other people’s manga and says so on the page. The drawing in the early volumes is rough and energetic, the monsters are properly unpleasant, and the jokes arrive at odd moments.</p>

<h2>Read or watch?</h2>
<p>Either is a good way in. MAPPA’s anime began in 2020 and is admired for its fights, which are easier to follow in motion than on the page. The second season, from 2023, contains the Shibuya story, the part most readers remember best. A third began in January 2026 with the Culling Game. Only the manga tells the whole story so far.</p>

<h2>The order</h2>
<ol>
<li><strong>Start with volume 1</strong> or the first episode.</li>
<li><strong>Volume 0</strong> is a separate story, drawn before the series, about a boy called Yuta Okkotsu who is haunted by a childhood friend. The film <em>Jujutsu Kaisen 0</em> is based on it. It can be read first, but it means more once you have met Gojo, so after the first season is a good time.</li>
<li><strong>Do not look anything up.</strong> The best-known deaths are discussed freely online, often in pictures.</li>
</ol>

<h2>Who should leave it alone</h2>
<p>It is violent, with a fair amount of mutilation, and children are among the victims. Its last part divided readers: some admired its speed, and others thought that too much was left unsaid. If you would like the same kind of story with more warmth, try <em>Demon Slayer</em>. If you would like it stranger still, try <em>Chainsaw Man</em>.</p>

<h2>Where to find it</h2>
<p>Viz Media publishes the volumes in English, and its Shonen Jump app has all the chapters for a monthly fee. The anime is on Crunchyroll in many countries. Services change, so check before subscribing to one for a single series.</p>
    `,
  },
  {
    slug: 'your-first-anime',
    publishedAt: '2026-06-14',
    title: 'Your First Anime: Where to Start',
    subtitle: 'Six places to start, subtitles or dubbing, and when it is all right to give up',
    readingTime: 3,
    body: `
<p>Anime is a way of making things and not a kind of story. It includes war films, cookery programmes, love stories and a long-running series about a family who have dinner. If you have tried one and disliked it, you have learned about as much as you would from disliking one film.</p>

<h2>Start from something you know</h2>
<ul>
<li><strong>You like clever thrillers:</strong> <em>Death Note</em>, 37 episodes. A student finds a notebook that kills anyone whose name is written in it, and a detective tries to work out who has it.</li>
<li><strong>You like fantasy, and are a little tired of it:</strong> <em>Frieren: Beyond Journey’s End</em>. The heroes have already saved the world. The elf who was with them outlives the others and wonders why she never got to know them.</li>
<li><strong>You like comedies about families:</strong> <em>Spy x Family</em>. A spy, an assassin and a small girl who can read minds pretend to be a normal household. Only the girl knows the truth.</li>
<li><strong>You like history with some weight:</strong> <em>Vinland Saga</em>. A young Viking wants revenge, and the series is less and less sure that he should.</li>
<li><strong>You want to be impressed:</strong> <em>Demon Slayer</em>, for fights that look like moving woodblock prints.</li>
<li><strong>You want one complete adventure:</strong> <em>Fullmetal Alchemist: Brotherhood</em>, 64 episodes, with a proper ending.</li>
</ul>
<p>If a series is too much to take on, watch a film. <em>Spirited Away</em> or <em>My Neighbor Totoro</em> will do for any age, <em>Your Name</em> for anyone who likes a love story, and <em>Akira</em> for adults with strong nerves.</p>

<h2>Subtitles or dubbing?</h2>
<p>Whichever lets you enjoy it. Subtitles keep the original actors, whose voices are a large part of the performance. Dubbing leaves your eyes free for the picture, which somebody has taken trouble over. English dubs vary, but the good ones are very good. Try the same five minutes both ways and keep the one you forget about.</p>

<h2>How it is organised</h2>
<p>Most series are now made in seasons of twelve or thirteen episodes, each a little over twenty minutes long, opening and closing songs included. A season is therefore about four or five hours. New ones start in January, April, July and October. Older series may run to hundreds of episodes, because they were broadcast every week all the year round.</p>
<p>Those older weekly series sometimes contain <em>filler</em>, episodes invented to give the manga time to get ahead. Lists of which ones can be skipped are easy to find.</p>

<h2>Three episodes, then decide</h2>
<p>A common rule is to watch three episodes before giving up. It makes sense, since the first is spent on introductions and the third is often where a series shows what it is really about. It is not a duty. If you dislike the main character’s voice, that is not going to improve.</p>

<h2>Things that may surprise you</h2>
<ul>
<li><strong>The mood changes quickly.</strong> A serious scene may be interrupted by a joke drawn in a completely different style.</li>
<li><strong>There may be no ending.</strong> Many anime cover only part of a manga and stop. The rest is in the books.</li>
<li><strong>Some series put teenage characters in sexual jokes or poses.</strong> It is common enough to be worth knowing about before you choose something to watch with your family. Check the age rating and a review.</li>
</ul>

<h2>Where to watch</h2>
<p>Crunchyroll has the largest collection and shows many new series soon after Japan. Netflix, Prime Video, Disney+ and Hulu have some each, and which of them has a particular title depends on your country and the month. Some publishers put first episodes on YouTube. Look for the title you want first, and pay for a service second.</p>

<h2>What to do next</h2>
<p>When you find something you like, look up who directed it and which studio made it, and whether there is a manga. The third question is the useful one. If the season has ended at the worst possible moment, the next chapter was very likely printed years ago.</p>
    `,
  },
];

// The guides are written here rather than in data/, so scripts/numerologize.ts
// never sees them. Their readings are therefore fitted on the way out — the same
// composer, the same arithmetic, computed from the same title, so a guide reads
// exactly as a glossary entry does. injectReading is deterministic and pure, so
// this costs one string build per guide and nothing else.
function withReading(guide: StandaloneGuide): StandaloneGuide {
  return {
    ...guide,
    body: injectReading(guide.body, {
      title: guide.title,
      kind: 'guide',
      seed: guide.slug,
      written: writtenReading('startGuides', guide.slug),
      heading: 'The guide by its numbers',
    }),
  };
}

const READ_GUIDES: StandaloneGuide[] = STANDALONE_GUIDES.map(withReading);

export function getStandaloneGuide(slug: string): StandaloneGuide | null {
  return READ_GUIDES.find((g) => g.slug === slug) ?? null;
}

export function getAllStandaloneGuides(): StandaloneGuide[] {
  return READ_GUIDES;
}
