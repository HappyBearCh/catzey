// The longer writing on a genre, topic or tag hub: what is in the list below,
// how its parts differ and where to begin. A hub without it is a list of links
// under two sentences. The glossary defines each term, so these do not.
//
// Text carries [label](target) links. A target may be shortened to s:<slug>
// (series), c:<slug> (creator), g:<slug> (glossary) or l:<slug> (guide).

export interface HubSection {
  heading: string;
  paragraphs: string[];
}

const PREFIX: Record<string, string> = {
  s: '/wiki/series/',
  c: '/wiki/creator/',
  g: '/glossary/',
  l: '/learn/',
};

const SECTIONS: Record<string, HubSection[]> = {
  'genre:shonen': [
    {
      heading: 'More than fighting',
      paragraphs: [
        'The battle series are the famous ones, but they are only part of this list. [Hikaru no Go](s:hikaru-no-go) is about a board game, [Bakuman](s:bakuman) about drawing manga for a living, [Silver Spoon](s:silver-spoon) about an agricultural school, and [Black Jack](s:black-jack) about a surgeon without a licence. [Barefoot Gen](s:barefoot-gen), a survivor’s account of Hiroshima, began in Weekly Shōnen Jump. What they share is the kind of magazine that printed them.',
        'For how the battle series themselves are put together, see [what makes a battle shōnen work](l:what-makes-a-battle-shonen-work).',
      ],
    },
    {
      heading: 'Choosing by length',
      paragraphs: [
        'Length is the first practical question, because the best-known series are enormous. [Naruto](s:naruto) runs to 72 volumes and [Bleach](s:bleach) to 74, and [One Piece](s:one-piece) has been going since 1997. If that is off-putting, [Death Note](s:death-note) finishes in 12, [Hell’s Paradise](s:hells-paradise) in 13, [The Promised Neverland](s:the-promised-neverland) in 20 and [Demon Slayer](s:demon-slayer) in 23. None of the four needs a season of your life.',
        'There are complete stories in a single book too: Akira Toriyama’s [Sand Land](s:sand-land), and Tatsuki Fujimoto’s [Look Back](s:look-back) and [Goodbye, Eri](s:goodbye-eri).',
      ],
    },
    {
      heading: 'A first series',
      paragraphs: [
        'For a long adventure that ends well, begin with [Fullmetal Alchemist](s:fullmetal-alchemist). For fights won by thinking, [Hunter x Hunter](s:hunter-x-hunter) or [World Trigger](s:world-trigger). For a match you will remember, [Slam Dunk](s:slam-dunk). For something quieter, [Frieren](s:frieren), which starts where most adventures stop. To see where a good deal of it came from, read the first few volumes of [Dragon Ball](s:dragon-ball) or [Ashita no Joe](s:ashita-no-joe).',
      ],
    },
  ],
  'genre:seinen': [
    {
      heading: 'What adult magazines make room for',
      paragraphs: [
        'It is easy to come away thinking that seinen means blood. [Berserk](s:berserk), [Gantz](s:gantz) and [Hellsing](s:hellsing) are all here, but so are [Yotsuba&!](s:yotsuba), about a small girl finding things out, [Chi’s Sweet Home](s:chis-sweet-home), about a kitten, and [What Did You Eat Yesterday?](s:what-did-you-eat-yesterday), which prints the recipes.',
        'What adult magazines really offer is room for subjects that need some experience of life to be interesting: a marriage in nineteenth-century Central Asia in [A Bride’s Story](s:a-brides-story), working in orbit in [Planetes](s:planetes), learning to live with an injury in [Real](s:real), or simply not knowing what to do after university in [Solanin](s:solanin).',
      ],
    },
    {
      heading: 'Four ways in',
      paragraphs: [
        'For a thriller, [Monster](s:monster) follows a surgeon across Germany after the boy whose life he saved. For history, [Vinland Saga](s:vinland-saga) begins as a revenge story among Vikings and slowly turns against revenge. For science fiction, [Akira](s:akira) is six large volumes, and tells far more than the film. For comedy, [Saint Young Men](s:saint-young-men) puts Jesus and the Buddha in a flat in Tokyo.',
        'If time is short, [Domu](s:domu) is one book, [A Distant Neighborhood](s:a-distant-neighborhood) is two and [Uzumaki](s:uzumaki) is three.',
      ],
    },
    {
      heading: 'Before you begin a long one',
      paragraphs: [
        'Several of the most admired series here are unfinished, and some may stay that way. [Vagabond](s:vagabond) stopped in 2015. [Berserk](s:berserk) outlived its creator and is being continued by his friend and his studio. [Historie](s:historie) appears slowly. None of that is a reason to avoid them, but it is worth knowing beforehand; [why manga series go on hiatus](l:why-manga-series-go-on-hiatus) explains how it happens. Readers who want adults at the centre of the story can also try our guide to [manga with adult protagonists](l:manga-with-adult-protagonists).',
      ],
    },
  ],
  'genre:romance': [
    {
      heading: 'Will they, or what happens after',
      paragraphs: [
        'Most of the series below belong to one of two kinds. In the first, the question is whether two people will get together, and the pleasure is in the delay. [Maison Ikkoku](s:maison-ikkoku) takes 15 volumes over it, [Kimi ni Todoke](s:kimi-ni-todoke) takes 30, and [Kaguya-sama: Love Is War](s:kaguya-sama-love-is-war) makes the refusal to confess into a battle of wits.',
        'In the second, that question is settled early and the story asks what comes next. [Horimiya](s:horimiya) pairs its couple off near the beginning, [Fly Me to the Moon](s:fly-me-to-the-moon) starts with a wedding, and [Wotakoi](s:wotakoi) follows office workers who are already going out. If you find misunderstandings tiring, begin with the second kind.',
      ],
    },
    {
      heading: 'For the mood you are in',
      paragraphs: [
        'To laugh: [Ranma ½](s:ranma-half), [Lovely Complex](s:lovely-complex) or [Monthly Girls’ Nozaki-kun](s:monthly-girls-nozaki-kun). To cry: [Your Lie in April](s:your-lie-in-april) or [Orange](s:orange). For grown-up trouble: [Nana](s:nana), which is unfinished, [Paradise Kiss](s:paradise-kiss) or [Tokyo Tarareba Girls](s:tokyo-tarareba-girls). For history: [Emma](s:emma), about a maid in Victorian London, or [The Rose of Versailles](s:the-rose-of-versailles).',
        'For quiet company there is [Insomniacs After School](s:insomniacs-after-school), about two students who cannot sleep, and [A Sign of Affection](s:a-sign-of-affection), whose heroine is deaf and whose most important conversations are signed.',
      ],
    },
    {
      heading: 'A tradition worth going back for',
      paragraphs: [
        'Much of how manga draws love, with thoughts floating free of any balloon and backgrounds that follow a mood instead of a room, was worked out in girls’ magazines in the 1970s. [The Heart of Thomas](s:the-heart-of-thomas) is a good place to see it. Our guides cover [the artists who did it](l:the-year-24-group-and-the-reinvention-of-shojo), [shōjo of the 1990s](l:shojo-manga-of-the-1990s), [romantic comedy](l:romantic-comedy-in-manga) and [LGBTQ stories in manga](l:lgbtq-stories-in-manga).',
      ],
    },
  ],
  'genre:horror': [
    {
      heading: 'Five kinds of fear',
      paragraphs: [
        'The series below are frightening in different ways, and it helps to know which kind you like. Junji Ito’s [Uzumaki](s:uzumaki), [Tomie](s:tomie) and [Gyo](s:gyo) take one absurd idea and follow it until it stops being funny. [Parasyte](s:parasyte), [Tokyo Ghoul](s:tokyo-ghoul) and [Devilman](s:devilman) put the monster inside the hero.',
        '[The Drifting Classroom](s:the-drifting-classroom) and [I Am a Hero](s:i-am-a-hero) are about what people do when order breaks down. [Homunculus](s:homunculus) keeps its horror inside one man’s head. And [The Summer Hikaru Died](s:the-summer-hikaru-died) is about grief: a boy’s best friend has been replaced by something that looks like him, and he would rather have it than nobody.',
      ],
    },
    {
      heading: 'Where to begin, and how strong it is',
      paragraphs: [
        'Uzumaki is the usual first book, for good reason: it is three volumes, complete, and each chapter is its own nightmare. [Domu](s:domu) is a single volume and shows that a block of flats and an old man are enough. Parasyte is the best start for anyone who wants a plot as much as a scare, and it ends properly after ten volumes.',
        'Some of these are very strong. [Berserk](s:berserk), [Gantz](s:gantz) and [Elfen Lied](s:elfen-lied) contain sexual violence as well as gore, and Gyo is revolting on purpose. [Gegege no Kitaro](s:gegege-no-kitaro) and [Zom 100](s:zom-100) are at the gentle end, one a yokai adventure and the other a zombie comedy.',
      ],
    },
    {
      heading: 'Further reading',
      paragraphs: [
        'Our guide to [how manga horror works](l:how-manga-horror-works) explains the page turn and the sudden close-up, and there is a guide to [where to start with Junji Ito](l:where-to-start-with-junji-ito). For older roots, see the entries on [kaidan](g:kaidan), the traditional ghost story, [yurei](g:yurei) and [body horror](g:body-horror).',
      ],
    },
  ],
  'genre:slice-of-life': [
    {
      heading: 'What to expect from a story without a plot',
      paragraphs: [
        'These series are hard to recommend by describing what happens in them, because so little does. It is easier to say what they pay attention to. [Laid-Back Camp](s:laid-back-camp) is interested in tents, stoves and cold mornings. [Sweetness and Lightning](s:sweetness-and-lightning) is interested in a father learning to cook for his daughter. [Barakamon](s:barakamon) watches a calligrapher from the city being worn down by the kindness of an island.',
        'A good test is one volume read slowly. If you are waiting for the story to begin, try a different genre; if you notice that you have relaxed, there are plenty more.',
      ],
    },
    {
      heading: 'From very light to quite sad',
      paragraphs: [
        'At the light end are [Yotsuba&!](s:yotsuba), [Azumanga Daioh](s:azumanga-daioh) and [Nichijou](s:nichijou), which are comedies first. In the middle are [Skip and Loafer](s:skip-and-loafer), [Hirayasumi](s:hirayasumi) and [Our Little Sister](s:our-little-sister), where people are kind to one another and still have problems.',
        'At the other end, [March Comes in Like a Lion](s:march-comes-in-like-a-lion) deals with depression and bullying, [Sunny](s:sunny) with children living in a home, and [Solanin](s:solanin) with a sudden death. [Girls’ Last Tour](s:girls-last-tour) and [Yokohama Kaidashi Kikō](s:yokohama-kaidashi-kiko) are calm stories set after the world has more or less ended.',
      ],
    },
    {
      heading: 'The oldest idea in the newspaper',
      paragraphs: [
        'Ordinary life was a subject for manga long before anybody called it a genre. [Sazae-san](s:sazae-san) made four-panel jokes about one household from 1946 to 1974, and [Chibi Maruko-chan](s:chibi-maruko-chan) did the same for its author’s own childhood. The four-panel strip, or [yonkoma](g:yonkoma), is still where many of these series start. For more, read our guide to [slice of life and iyashikei](l:slice-of-life-and-iyashikei).',
      ],
    },
  ],
  'genre:sports': [
    {
      heading: 'Pick the story, not the sport',
      paragraphs: [
        'You do not need to care about the sport. It matters much more what each series thinks winning is for. [Haikyu!!](s:haikyu) believes in the team, and gives the losers as much attention as the winners. [Blue Lock](s:blue-lock) believes in selfishness and locks 300 strikers up together to prove it. [Ping Pong](s:ping-pong) is not sure that winning matters at all.',
        '[Real](s:real), about wheelchair basketball, is about what is left when the thing you were good at has gone. [Medalist](s:medalist) is as much about a coach as about the girl she trains with him, and [Aoashi](s:aoashi) is about learning to see the whole pitch.',
      ],
    },
    {
      heading: 'By sport',
      paragraphs: [
        'Baseball has the deepest shelf: [Touch](s:touch), [H2](s:h2) and [Cross Game](s:cross-game) by Mitsuru Adachi, where the game is half a love story, and the very long [Major](s:major) and [Ace of Diamond](s:ace-of-diamond). For basketball there are [Slam Dunk](s:slam-dunk) and [Kuroko’s Basketball](s:kurokos-basketball); for football, [Captain Tsubasa](s:captain-tsubasa), Blue Lock and Aoashi; for boxing, [Ashita no Joe](s:ashita-no-joe) and [Hajime no Ippo](s:hajime-no-ippo).',
        'Further from the usual list are judo in [Yawara!](s:yawara), American football in [Eyeshield 21](s:eyeshield-21), street racing in [Initial D](s:initial-d) and competitive karuta, a card game played at the speed of a sprint, in [Chihayafuru](s:chihayafuru).',
      ],
    },
    {
      heading: 'Where to start',
      paragraphs: [
        'Ping Pong is the shortest of the great ones, at five volumes. Slam Dunk is the one most often named as the best, and its last match is reason enough. Cross Game, at 17 volumes, is the gentlest introduction for readers who think they dislike sport. Our guide to [how sports manga work](l:how-sports-manga-work) looks at the training chapters, the rival and the last minute of play, and the glossary explains [Kōshien](g:koshien), the high-school baseball tournament that so many of these heroes are trying to reach.',
      ],
    },
  ],
  'topic:shueisha': [
    {
      heading: 'Beyond the boys’ magazine',
      paragraphs: [
        'Shueisha began in 1925 as the entertainment arm of Shogakukan, and the two companies are still linked. Its girls’ magazines are as important as Jump in their own field: [Ribon](g:ribon), where [Chibi Maruko-chan](s:chibi-maruko-chan) and [Marmalade Boy](s:marmalade-boy) ran, and [Margaret](g:margaret), home of [The Rose of Versailles](s:the-rose-of-versailles) and [Boys Over Flowers](s:boys-over-flowers). Its magazines for adults published [Kingdom](s:kingdom), [Golden Kamuy](s:golden-kamuy) and [Gantz](s:gantz).',
        'So there is no single Shueisha style. What its magazines do share is a habit of finding artists young, through prizes for newcomers, and keeping them. Our guide to [how Weekly Shōnen Jump shaped manga](l:how-weekly-shonen-jump-shaped-manga) follows the best-known example.',
      ],
    },
  ],
  'topic:kodansha': [
    {
      heading: 'Girls’ magazines and patient ones',
      paragraphs: [
        'Kodansha’s range is easiest to see from its girls’ and women’s titles, which the famous boys’ series tend to hide. Its magazine Nakayoshi ran [Sailor Moon](s:sailor-moon) and [Cardcaptor Sakura](s:cardcaptor-sakura), and its magazines for women published [Nodame Cantabile](s:nodame-cantabile), [Chihayafuru](s:chihayafuru) and [Princess Jellyfish](s:princess-jellyfish).',
        'Its adult magazines have a reputation for patience. [Vinland Saga](s:vinland-saga) began in a boys’ weekly, moved to a monthly that suited it better, and ran for twenty years. [Space Brothers](s:space-brothers) reached 46 volumes in Morning. Readers new to the publisher could begin with either, or with [Blue Period](s:blue-period), about a student who discovers painting late and works at it as other heroes work at fighting.',
      ],
    },
  ],
  'topic:shogakukan': [
    {
      heading: 'Three artists and a house style',
      paragraphs: [
        'If Shogakukan has a house style, three artists made it. [Rumiko Takahashi](c:rumiko-takahashi) has drawn for Weekly Shōnen Sunday since 1978, moving from [Urusei Yatsura](s:urusei-yatsura) to [Ranma ½](s:ranma-half), [Inuyasha](s:inuyasha) and now [Mao](s:mao). [Mitsuru Adachi](c:mitsuru-adachi) gave the magazine [Touch](s:touch) and [Cross Game](s:cross-game). [Gosho Aoyama](c:gosho-aoyama) has kept [Detective Conan](s:detective-conan) going there since 1994. Romance, jokes and clear, uncrowded pages are common to all three.',
        'For adults, its Big Comic magazines published much of [Naoki Urasawa](c:naoki-urasawa)’s work, including [Monster](s:monster) and [20th Century Boys](s:20th-century-boys), and Taiyō Matsumoto’s [Ping Pong](s:ping-pong). [Hirayasumi](s:hirayasumi) is a good recent series to begin with. There are guides to starting with [Takahashi](l:where-to-start-with-rumiko-takahashi), [Adachi](l:where-to-start-with-mitsuru-adachi) and [Urasawa](l:where-to-start-with-naoki-urasawa).',
      ],
    },
  ],
  'topic:viz-media': [
    {
      heading: 'How its books have changed',
      paragraphs: [
        'Someone who collects old Viz editions can watch American ideas about manga change along the shelf. Early releases were cut into thin comic books and mirrored so that they read from left to right, which turned right-handed swordsmen into left-handed ones. Collected paperbacks took over in the 2000s, printed in the Japanese direction, with a page at the back warning readers that they had opened the book at the wrong end.',
        'Its imprints are a rough guide to what is inside: Shonen Jump for the boys’ series, Shojo Beat for girls’ and women’s titles such as [Kimi ni Todoke](s:kimi-ni-todoke), and Viz Signature for adult and literary work, including [Uzumaki](s:uzumaki), [Monster](s:monster) and [Goodnight Punpun](s:oyasumi-punpun). For the difference between a single volume, an omnibus and a deluxe edition, see [manga editions explained](l:manga-editions-explained); for reading online, [where to read manga legally](l:where-to-read-manga-legally).',
      ],
    },
  ],
  'topic:weekly-shonen-jump': [
    {
      heading: 'Reading the magazine by decade',
      paragraphs: [
        'One way to know Jump is to read one series from each period. From the 1970s, [Kochikame](s:kochikame), a police comedy that ran without a break for forty years and 200 volumes. From the 1980s, [Fist of the North Star](s:fist-of-the-north-star) or [City Hunter](s:city-hunter), when its heroes were grown men. From the 1990s, [Yu Yu Hakusho](s:yu-yu-hakusho) or Slam Dunk, from the years when its sales were highest.',
        'From the 2000s, [Death Note](s:death-note), a Jump hit with hardly a punch in it. From the 2010s, [Haikyu!!](s:haikyu) or [The Promised Neverland](s:the-promised-neverland). And from the 2020s, [Akane-banashi](s:akane-banashi), which gives traditional comic storytelling the shape of a tournament. [Bakuman](s:bakuman) is about the magazine itself: two boys try to get a series into Jump and keep it there, and its editors and surveys are drawn from life.',
      ],
    },
  ],
  'topic:shonen-jump': [
    {
      heading: 'Which Jump is which',
      paragraphs: [
        'The name covers a family of publications, and it is useful to know which one a series came from. The weekly magazine works at a pace of about nineteen pages a week, and its series live or die by reader surveys. Jump SQ, a monthly started in 2007, suits longer chapters and more detailed art, as in [Blue Exorcist](s:blue-exorcist) and [World Trigger](s:world-trigger), which moved there from the weekly.',
        'Shōnen Jump+ is a website and an app, with no fixed page count and more room for odd ideas. [Dandadan](s:dandadan), [Summer Time Rendering](s:summer-time-rendering) and Tatsuki Fujimoto’s one-shot [Look Back](s:look-back) all appeared there. Our guide to [how web manga became mainstream](l:how-web-manga-became-mainstream) describes how publishing online changed what the brand would print.',
      ],
    },
  ],
  'topic:osamu-tezuka': [
    {
      heading: 'Where to begin with so much',
      paragraphs: [
        'Tezuka drew an enormous amount, for children and adults, and it does not all read alike. [Black Jack](s:black-jack) is the easiest beginning, because every chapter is a complete story. [Dororo](s:dororo), a dark adventure about a boy winning back his own body, is short and fast. Buddha is the best of the long works to read from start to finish. Phoenix is the most ambitious, a set of separate stories running from ancient Japan to the end of humanity, and he left it unfinished when he died.',
        'New readers are often surprised by the jokes. A small, round comic figure may wander into a tragic scene, and familiar faces turn up in different series playing different parts, because Tezuka treated his characters as a company of actors. Our guide to [where to start with Osamu Tezuka](l:where-to-start-with-osamu-tezuka) goes further, and [Osamu Tezuka and modern manga](l:osamu-tezuka-and-modern-manga) weighs up how much he really invented.',
      ],
    },
  ],
  'topic:astro-boy': [
    {
      heading: 'A children’s hero with adult problems',
      paragraphs: [
        'The cheerful theme tune hides how uneasy the stories are. Robots in Astro Boy can think and feel, but they are bought, sold and scrapped, and Astro spends much of his time defending people who do not consider him one of them. He is built, abandoned and sold to a circus before the kindly Professor Ochanomizu takes him in, and his strength never settles the question of where he belongs.',
        'The chapters are mostly separate, so there is no need to begin at the beginning. The one to look for is “The Greatest Robot on Earth”, in which a robot named Pluto is sent to destroy the seven strongest robots in the world and is not sure that he wants to. It was the story Urasawa chose to retell. The entries on [robots](g:robot) and [science fiction manga](g:sf-manga) trace what came after.',
      ],
    },
  ],
  'tag:translation': [
    {
      heading: 'Small words, large choices',
      paragraphs: [
        'The hard parts are often the short ones. Japanese has many words for “I”, and a character who says ore is telling you something that a character who says boku is not; English has one word for both. A sentence can leave out its subject altogether, so a translator must sometimes decide who is being talked about before the story has said. Jokes that depend on how a name is written may have to become different jokes.',
        'None of this has one right answer, which is why two editions of the same book can both be good and still disagree. The essays below compare what was on the Japanese page with what reached the English one, and ask what the reader gained or lost.',
      ],
    },
  ],
  'tag:localization': [
    {
      heading: 'Three well-known cases',
      paragraphs: [
        '[Detective Conan](s:detective-conan) is sold in English as Case Closed. In the 1990s American broadcast of [Sailor Moon](s:sailor-moon), Usagi became Serena and whole episodes were left out. And in the English version of the Pokémon anime, a character holding a plate of rice balls famously calls them jelly doughnuts.',
        'It is easy to laugh, but each change was made by someone guessing what a child in another country would put up with. Habits have since moved the other way. Many English editions now keep honorifics and food names and explain them in a note, on the assumption that readers have come for Japan as well as for the story. Our guide to [Japanese honorifics in manga](l:japanese-honorifics-in-manga) covers the words most often kept.',
      ],
    },
  ],
  'tag:dubbing': [
    {
      heading: 'Listening to a dub',
      paragraphs: [
        'The best way to judge a dub is to watch one scene twice, once in each language, and ignore the words. Listen for pace, for who is allowed to be silent, and for whether a character sounds the same age. A dub that changes every line may keep all of that, and one that translates faithfully may lose it.',
        'It also helps to know when a dub was made. Early television dubs were cut to suit broadcasters and advertisers, home-video dubs were made for fans who already knew the original, and many are now recorded within weeks of the Japanese broadcast. Our guide to [how a manga becomes a franchise](l:how-a-manga-becomes-a-franchise) explains where the anime itself comes in.',
      ],
    },
  ],
};

/** Writes the short link targets out in full. */
export const expandLinks = (text: string) =>
  text.replace(/\]\(([scgl]):([a-z0-9-]+)\)/g, (_, k: string, slug: string) => `](${PREFIX[k]}${slug})`);

/** The sections for a hub, with links written out in full; empty when it has none. */
export function getHubSections(kind: 'genre' | 'topic' | 'tag', slug: string): HubSection[] {
  return (SECTIONS[`${kind}:${slug}`] ?? []).map((s) => ({
    heading: s.heading,
    paragraphs: s.paragraphs.map(expandLinks),
  }));
}
