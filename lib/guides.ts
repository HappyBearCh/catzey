import { injectReading } from '@/lib/numerologize';
import { writtenReading } from '@/lib/readings';

export interface Guide {
  slug: string;
  title: string;
  subtitle: string;
  readingTime: number;
  /** A shorter title for search results, when the title runs past about 60 characters. */
  resultTitle?: string;
  body: string; // HTML content
}

const GUIDES: Record<string, Guide> = {
  manga: {
    slug: 'manga',
    title: 'The Complete History of Manga: From Hokusai to Global Phenomenon',
    subtitle: 'Two centuries of Japanese drawing and printing, and how they led to the weekly magazine',
    readingTime: 4,
    body: `
<p>There is no single day on which manga was invented. The word is older than the comics, the comics are older than the magazines, and the magazines are older than most of what readers abroad think of as manga. This guide follows the story in order, and stops at the points where something changed that can still be seen on the page.</p>

<h2>The word came first</h2>
<p>The word <em>manga</em> (漫画) was in use by the end of the eighteenth century for loose or informal drawings. It became widely known through Katsushika Hokusai, whose <em>Hokusai Manga</em> began to appear in 1814 and ran to fifteen volumes, the last of them published in 1878, long after his death. These were books of sketches: wrestlers, fish, bridges, ghosts, people pulling faces. They tell no continuous story. Calling Hokusai the first mangaka is a pleasant exaggeration, but he did give the word its fame.</p>

<h2>Newspapers and children’s magazines</h2>
<p>Comics in the modern sense arrived with newspapers. Rakuten Kitazawa, who had learned from Western cartoonists working in Japan, drew the comic supplement <em>Jiji Manga</em> for the newspaper <em>Jiji Shinpō</em> from 1902 and later founded the colour magazine <em>Tokyo Puck</em>. By the 1930s children had long-running favourites of their own, among them Suihō Tagawa’s <em>Norakuro</em>, about a stray dog who joins the army.</p>
<p>After the war paper was scarce and money scarcer. Families read newspaper strips such as Machiko Hasegawa’s <em>Sazae-san</em>, which began in 1946. Children bought cheap red-covered books from sweet shops, or borrowed comics from rental libraries for a few yen a night.</p>

<h2>Osamu Tezuka and the long story</h2>
<p>One of those cheap books was <em>Shin Takarajima</em> (New Treasure Island), drawn by Osamu Tezuka from a plan by Shichima Sakai and published in 1947, when Tezuka was eighteen. It is usually said to have sold about 400,000 copies. Its opening, a boy driving a sports car to the harbour, spends several pages on what an earlier artist might have shown in one picture. Readers who later became artists remembered it as something like watching a film.</p>
<p>Tezuka did not invent movement in comics, and historians have found plenty of earlier examples. What he did was apply it to long stories with tragedy in them, and go on doing so for four decades, in <em>Astro Boy</em>, <em>Princess Knight</em>, <em>Phoenix</em> and <em>Black Jack</em>.</p>

<h2>The answer from the rental libraries</h2>
<p>Not everybody wanted to be Tezuka. In 1957 Yoshihiro Tatsumi began to use the word <em>gekiga</em>, “dramatic pictures”, for the harder, more realistic stories that he and other young artists were drawing for the rental trade. Their readers were often teenagers already at work. When the libraries declined, that audience did not vanish. The magazine <em>Garo</em>, founded in 1964 to carry Sanpei Shirato’s <em>Kamui Den</em>, gave it a home, and men’s magazines soon followed.</p>

<h2>The weekly magazine takes over</h2>
<p>On 17 March 1959 two publishers launched rival weeklies on the same day: <em>Weekly Shōnen Magazine</em> and <em>Weekly Shōnen Sunday</em>. <em>Weekly Shōnen Jump</em> joined them in 1968. A weekly schedule changed how stories were built. Every chapter had to end with a reason to come back, assistants became necessary, and editors grew into something close to collaborators.</p>
<p>Shōjo magazines went through their own transformation in the 1970s. Riyoko Ikeda’s <em>The Rose of Versailles</em> turned the French Revolution into a popular sensation, and Moto Hagio, Keiko Takemiya and others now grouped as the Year 24 Group brought science fiction, boarding schools and private thoughts that drift outside the panel borders.</p>

<h2>Growing up and selling millions</h2>
<p>By the 1980s people who had grown up with the weeklies were adults and still reading. Katsuhiro Otomo’s <em>Akira</em> ran in <em>Weekly Young Magazine</em> from 1982 to 1990, and the film of 1988 carried his name abroad. In the same years <em>Dragon Ball</em> helped to make <em>Jump</em> the largest of the weeklies. Its record, 6.53 million copies of a single issue, dates from the turn of 1995. Within a few years <em>Dragon Ball</em> and <em>Slam Dunk</em> had finished and the figure had fallen by millions. No manga magazine has come near it since.</p>

<h2>How it reached everyone else</h2>
<p>Early English editions were often mirrored so that they read from left to right, and sold as thin comic books. In 2002 the publisher Tokyopop made a selling point of leaving the pages as they were drawn, which was cheaper as well as more faithful, and small paperbacks read from right to left became the standard. French and Italian readers had been buying manga in quantity for years, helped by television: <em>Dragon Ball</em> and <em>Captain Tsubasa</em> were known to children there before the books arrived.</p>
<p>Unofficial translations filled the gaps, and publishers eventually learned from their speed. Since 2019 Shueisha’s Manga Plus service has offered new chapters in English on the day they appear in Japan. In the same year digital comics overtook printed ones in Japan by value.</p>

<h2>What has stayed the same</h2>
<p>A chapter read on a phone today is still, in most cases, drawn as a right-to-left page in black and white, built around the moment of turning over. That arrangement was made for cheap paper and a weekly deadline. Two centuries after Hokusai’s sketchbooks the paper is optional, and the deadline is not.</p>
    `,
  },

  anime: {
    slug: 'anime',
    title: 'Anime: A Century of Japanese Animation That Remade Global Culture',
    subtitle: 'From short silent comedies in 1917 to new episodes on the day they are broadcast',
    readingTime: 4,
    body: `
<p>Anime is simply the Japanese word for animation, shortened. In Japan it covers everything that moves by being drawn, wherever it was made. Elsewhere it means animation from Japan. The history below is the second kind, and it is largely the story of people finding ways to make more film than their money allowed.</p>

<h2>1917: three beginnings</h2>
<p>Three men released animated films in Japan in 1917: Ōten Shimokawa, a cartoonist, Jun’ichi Kōuchi, a painter and cartoonist, and Seitarō Kitayama, who went on to set up a studio of his own. Which of them was first in the cinema is still argued over. Most of the evidence is gone, because prints were worn out, recut or burned, and the great earthquake of 1923 destroyed much of what was in Tokyo. The oldest film known to survive is Kōuchi’s <em>Namakura Gatana</em>, a few minutes long, in which a foolish samurai buys a blunt sword and tries it out on passers-by.</p>

<h2>Paper, silhouettes and a war</h2>
<p>For two decades animation was the work of small workshops. Celluloid was expensive, so many artists moved cut paper instead. Noburō Ōfuji became known abroad for his films in patterned paper and silhouette. The state took an interest during the war, and in 1945 the navy’s commission <em>Momotarō: Sacred Sailors</em>, directed by Mitsuyo Seo, became Japan’s first feature-length animated film. It is propaganda, with soldiers played by small animals. The young Osamu Tezuka saw it in a cinema that had survived the air raids, and later named it as one of the things that made animation seem worth attempting.</p>

<h2>Tōei and the colour feature</h2>
<p>In 1958 the studio now called Toei Animation released <em>The White Snake Enchantress</em>, Japan’s first colour animated feature. The studio hoped to be the Disney of the East and trained a generation for it. Among the people who passed through were Isao Takahata and Hayao Miyazaki, who met there and were both active in its union.</p>

<h2>1963: animation once a week</h2>
<p>Tezuka’s own studio, Mushi Production, put <em>Astro Boy</em> on television on 1 January 1963. A half-hour every week was far beyond what a small company could draw, so it drew less. Mouths moved while faces stayed still, one drawing was held for several frames, and backgrounds and walking cycles were kept and used again. Tezuka also sold the series cheaply and expected to earn the difference from merchandise.</p>
<p>Both decisions lasted. Television anime learned to do a great deal with a held pose, a camera move and a voice. It also learned to depend on money from somewhere other than broadcasting, which is still the case and still a complaint.</p>

<h2>Robots, fans and the home video</h2>
<p><em>Space Battleship Yamato</em> in 1974 and <em>Mobile Suit Gundam</em> in 1979 have similar histories: modest ratings at first, a shortened run, then a wave of teenage fans and successful films. <em>Gundam</em> treated its robots as equipment and its pilots as frightened young soldiers, and the plastic model kits that followed did better business than the programme had.</p>
<p>In the 1980s video recorders made another market possible. Films and series could be sold directly to viewers without passing through television, and <em>Dallos</em>, in 1983, is generally counted as the first of these original video animations. Money was loose, audiences were adult, and some of the most lavish drawing of the period went into tapes that few people saw.</p>

<h2>Ghibli, Akira, Evangelion</h2>
<p>Miyazaki’s <em>Nausicaä of the Valley of the Wind</em> was released in 1984, and its success led to the founding of Studio Ghibli the following year. <em>Akira</em>, in 1988, showed foreign audiences something they had not known to expect. In 1995 Hideaki Anno’s <em>Neon Genesis Evangelion</em> began as a story about children piloting giant machines and ended inside their heads, with two last episodes that are still being argued about.</p>
<p>Two years later <em>Pokémon</em> reached television, and a generation outside Japan started watching anime without always knowing that it was Japanese. Miyazaki’s <em>Spirited Away</em>, from 2001, received the Academy Award for best animated feature in 2003.</p>

<h2>The same day, everywhere</h2>
<p>For years viewers abroad depended on tapes, and later on files, subtitled by other fans. Crunchyroll, founded in 2006, began as a site carrying such unlicensed copies, then changed sides and from 2009 built its business on licensed episodes shown soon after their Japanese broadcast. It is now owned by Sony.</p>
<p>The audience in cinemas has grown as well. <em>Demon Slayer: Mugen Train</em>, released in 2020, became the highest-earning film in Japanese history and the highest-earning anime film in the world. Its successor <em>Infinity Castle</em> took the second of those records in 2025.</p>

<h2>What to look for</h2>
<p>If you want to see this history at work, watch the still moments. A strand of hair moving across an unmoving face, a long look at a telegraph pole, a background sliding past a figure that hardly changes: these began as ways to save drawings. Good directors turned them into a style, and by now they are used even when there is money to spare.</p>
    `,
  },

  industry: {
    slug: 'industry',
    resultTitle: 'Inside the Manga and Anime Industry: How It Really Works',
    title: 'Inside the Manga and Anime Industry: How the Business Really Works',
    subtitle: 'Magazines, committees, studios, and where the money goes',
    readingTime: 4,
    body: `
<p>A popular manga may appear in a magazine, a paperback, a phone app, a television series, a film, a stage play and a vending machine full of keyrings. Different companies are responsible for most of those, and they are paid in different ways. Knowing roughly how it fits together explains a good many things that puzzle fans, such as why a hit series can end after one season.</p>

<h2>The publishers</h2>
<p>Three companies dominate: Shueisha, Kodansha and Shogakukan. Shueisha was founded as the entertainment arm of Shogakukan in 1925, and the two are still linked. Kadokawa, Hakusensha, Square Enix, Akita Shoten and Futabasha are also important, and between them they account for a large share of the series that people abroad have heard of.</p>
<p>The magazine was traditionally the shop window. It is cheap, printed on poor paper and meant to be thrown away. The profit is in the collected volumes, the <em>tankōbon</em>, and increasingly in digital sales. In Japan digital comics have been worth more than printed ones since 2019.</p>

<h2>How the artist is paid</h2>
<p>A serialised artist normally receives a fee for each page and later a royalty on the books, commonly around ten per cent of the cover price. In most cases the assistants are paid by the artist, not by the publisher. An artist whose books sell badly can therefore be busy, published nationally and barely breaking even. One whose books sell well earns from every reprint, for years.</p>
<p>That gap explains why cancellation matters so much. In magazines such as <em>Weekly Shōnen Jump</em>, readers’ votes are one of the things that decide whether a new series survives. A story ended early may never fill enough volumes to earn a real royalty.</p>

<h2>Who pays for an anime</h2>
<p>Most television anime are paid for by a <em>production committee</em>, a group of companies that share the cost and the risk. A typical one might include the publisher, a music company, a broadcaster, a toy or games maker and a streaming service. Each puts in money and each takes the part of the rights that suits its business.</p>
<p>The studio that draws the series is often not among the owners, or holds only a small share. It is paid to make the programme. If the programme becomes a sensation, the committee benefits first. This is the main reason a studio can be admired all over the world and still be short of money.</p>
<p>It also explains the missing second season. The original may have been made partly to sell books, and may have done that job. The staff may be booked for years ahead. Or one partner may have decided that its own part of the arrangement did not pay.</p>

<h2>Inside a studio</h2>
<p>Animation is made in stages by many hands: script, storyboard, layout, key drawings, the drawings in between, colour, backgrounds, photography, sound. Much of the drawing is done by freelancers, many of them paid by the piece, and part of the work goes to studios elsewhere in Asia. Beginners’ earnings are low enough to have been a public concern in Japan for years.</p>
<p>There are exceptions. Kyoto Animation became known for training its own staff and employing them on salaries, and its work is often mentioned as evidence that this shows on screen.</p>

<h2>Everything with a face on it</h2>
<p>Figures, clothes, cards, games, cafés, pachinko machines and stage shows bring in money long after a series has ended. For the largest franchises, goods can be worth more than the story they come from. This has been part of the business since <em>Astro Boy</em>, whose television episodes were sold for less than they cost to make.</p>

<h2>What digital publishing changed</h2>
<p>Webtoon platforms from South Korea showed that comics could be read a chapter at a time on a phone, with some episodes free and others sold for small sums. Japanese publishers have their own versions. Shueisha’s Shōnen Jump+, started in 2014, has produced <em>Spy x Family</em> and <em>Dandadan</em>, and a series there does not have to fight for a fixed number of printed pages each week.</p>
<p>It has also given publishers new kinds of evidence. A magazine learns what readers liked from those who trouble to vote. An app can see where they stopped reading.</p>

<h2>What a reader can do</h2>
<p>The question is often asked, and the answer is not complicated. Buying the volumes, in print or digitally, is the support that reaches an artist most directly, because it carries a royalty. Reading on official services helps, since publishers can count it. Early sales matter more than later ones, because decisions about a new series are made early.</p>
    `,
  },

  reviews: {
    slug: 'reviews',
    resultTitle: 'How Manga and Anime Criticism Works',
    title: 'How Manga and Anime Criticism Works: From Fanzines to Video Essays',
    subtitle: 'Who has written about manga and anime, where to find them, and how to read a review',
    readingTime: 3,
    body: `
<p>People have been writing seriously about manga for at least half a century, in Japanese and then in other languages, often without being paid. This guide says who some of them were, what they were arguing about, and how to get some use out of a review now that there are more of them than anybody could read.</p>

<h2>Criticism in Japan</h2>
<p>In the 1960s, when the first generation raised on comics reached university, essays about manga began to appear alongside essays about film. The magazine <em>Manga Shugi</em>, founded in 1967 by Susumu Gondō and others, took artists from the rental libraries and from <em>Garo</em> as seriously as any novelist. The art critic Junzō Ishiko, who published a book on the art of manga in the same year, argued along similar lines. Much of this writing was about society: what a story said about work, class or the war.</p>
<p>A later generation asked how manga works as drawing. Fusanosuke Natsume, himself a cartoonist, became known for copying out other people’s pages in order to understand them, and for explaining what a line, a gap between panels or a drawn sound was doing. It is a very good method, and anyone with a pencil can try it.</p>

<h2>Criticism in English</h2>
<p>Frederik L. Schodt’s <em>Manga! Manga! The World of Japanese Comics</em>, published in 1983, introduced the subject to English readers at a time when hardly any of the works could be bought in translation. Scott McCloud’s <em>Understanding Comics</em>, ten years later, used manga to show that panels can linger on the parts of a single scene instead of hurrying from action to action. Susan Napier’s book on anime, first published around 2000, and the academic journal <em>Mechademia</em>, from 2006, brought the subject into universities.</p>

<h2>Fanzines and tapes</h2>
<p>Meanwhile fans wrote for each other. Before the web, that meant photocopied newsletters and small magazines, of which the Canadian <em>Protoculture Addicts</em> was one of the longest lived. A review in such a magazine was often mainly a description, for a good reason. The reader might have to wait months to see the work, and might then see it on a copied tape with no subtitles. Knowing the plot in advance was a help.</p>

<h2>Forums, scores and databases</h2>
<p>The web made the audience visible to itself. Anime News Network started in 1998. MyAnimeList, from 2004, let people keep a list of what they had watched and give each title a mark out of ten, and the average of those marks became a kind of verdict.</p>
<p>It is worth knowing what such an average measures. The people who score the third season of a series are the ones who liked the first two, so sequels do well. Marks given on the first day come from enthusiasts and, sometimes, from people with a grudge. Quiet books read by few have less reliable numbers than loud ones. A score says how much a title pleased those who chose it, which is useful, and not the same as how good it is.</p>

<h2>Video and production criticism</h2>
<p>Video essays suit animation, because the critic can show the shot in question. The best of them have made viewers aware of the people behind it: the key animator who drew ten particular seconds, or the episode director whose habits can be recognised from one series to the next. The credits were always there, but fewer people used to read them.</p>

<h2>How to read a review</h2>
<p>A few habits help.</p>
<ul>
<li><strong>Look for a particular page or scene.</strong> A reviewer who names one has been paying attention. One who writes only that the characters are well developed may not have been.</li>
<li><strong>Check how far they had read.</strong> A review of the first volume of a series that runs to forty is a review of its opening.</li>
<li><strong>Ask which version it was.</strong> A dull line may belong to the translator, and a slow episode to a studio waiting for more chapters.</li>
<li><strong>Find a critic you disagree with reliably.</strong> Someone whose taste you know to be the opposite of yours is nearly as helpful as a friend.</li>
</ul>

<h2>How to write one</h2>
<p>Say what the work is trying to do before saying whether it succeeds. A comedy about a housekeeping gangster should not be marked down for lacking suspense. Describe one page exactly. Mention the art, which is at least half of the work and in many reviews gets a single adjective. And say what the reader should be warned about without giving away the thing they would most like to discover.</p>
    `,
  },

  'light-novels': {
    slug: 'light-novels',
    resultTitle: 'Light Novels: Japan\'s Illustrated Prose, Explained',
    title: 'Light Novels: Japan\'s Illustrated Prose That Became an Anime Pipeline',
    subtitle: 'What a light novel is, where the format came from, and how so many became anime',
    readingTime: 4,
    body: `
<p>A light novel is a short Japanese paperback, written mostly for teenagers and young adults, with a manga-style cover and a few illustrations inside. It is prose. People who arrive from anime are sometimes surprised by this, and look for the panels.</p>

<h2>What makes one</h2>
<p>There is no strict definition, and Japanese readers disagree about the edges. The usual signs are practical ones. The book is small and slim. It opens with a few colour plates and has black-and-white pictures scattered through the text. Paragraphs are short, there is a lot of dialogue, and difficult characters carry small reading aids called furigana. Above all it is published by an imprint that calls its books light novels.</p>
<p>The illustrator is important to an unusual degree. Readers form their picture of the hero from the cover, and when an anime is made it normally starts from the illustrator’s designs. Two names on a light novel, one for the words and one for the pictures, deserve about the same attention.</p>

<h2>Before the name</h2>
<p>Paperback fiction for young readers was well established by the 1970s. Asahi Sonorama’s series, begun in 1975, specialised in science fiction and adventure, and Shueisha’s Cobalt line, from the following year, became the home of novels for girls. Role-playing games and fantasy arrived in the 1980s, and new imprints followed them: Fujimi Fantasia Bunko in 1988, Kadokawa’s Sneaker Bunko at about the same time, and Dengeki Bunko in 1993.</p>
<p>The term itself is generally credited to Keita Kamikita, who ran a science fiction and fantasy forum on the online service Nifty-Serve around 1990 and needed something to call these books. It was fans’ vocabulary at first and did not come into general use until the 2000s.</p>

<h2>The books that shaped it</h2>
<ul>
<li><strong><em>Slayers</em></strong>, by Hajime Kanzaka, made comic fantasy with a greedy, bad-tempered sorceress into one of the first big hits, at the start of the 1990s.</li>
<li><strong><em>Boogiepop and Others</em></strong>, by Kouhei Kadono, from 1998, told a school horror story out of order through several narrators, and influenced a large number of writers.</li>
<li><strong><em>Kino’s Journey</em></strong>, by Keiichi Sigsawa, is a set of short fables about a traveller who stays three days in each country and does not interfere.</li>
<li><strong><em>The Melancholy of Haruhi Suzumiya</em></strong>, by Nagaru Tanigawa, from 2003, became an anime in 2006 and showed how far such a pairing could go.</li>
<li><strong><em>Spice and Wolf</em></strong>, by Isuna Hasekura, is a fantasy about a pedlar and a wolf goddess in which the danger usually comes from the price of something.</li>
</ul>

<h2>Stories that began online</h2>
<p>In 2004 a site called <a href="https://syosetu.com/" target="_blank" rel="noopener">Shōsetsuka ni Narō</a>, “Let’s Become a Novelist”, opened for anyone who wanted to post fiction. It is free, it ranks stories by popularity, and it became the main nursery of <em>isekai</em>, tales of people carried off to another world. <em>Re:Zero</em> and <em>That Time I Got Reincarnated as a Slime</em> were posted there before publishers printed them. So was <em>The Apothecary Diaries</em>, which has no other world in it at all, only a palace and a girl who knows about poisons.</p>
<p><em>Sword Art Online</em> is often listed with them, but it is older. Reki Kawahara had published it on a personal website in the early 2000s, and it became a book in 2009, after another of Kawahara’s stories had won a Dengeki prize.</p>
<p>Online origins leave traces. Chapters are short and end on a hook. Titles grew long enough to serve as a summary, because in a list of thousands the title is the only advertisement. The hero’s abilities may be explained at a length that suits readers who liked them yesterday and want more today.</p>

<h2>From page to screen</h2>
<p>A successful light novel suits an anime producer. It comes with an audience, a set of character designs and several volumes of story. A manga version is often made as well, and for many readers abroad that is the first form they meet. When a story exists in three forms, the novel usually has the most thought in it, the manga the clearest action, and the anime the music. What gets lost is most often the narrator’s voice, and in comedy that can be the best part.</p>

<h2>Where to begin</h2>
<p>If you like history and mysteries, try <em>The Apothecary Diaries</em>. If you would like something quiet and strange, try <em>Kino’s Journey</em>, whose chapters can be read in almost any order. If you want to know what all the noise about isekai is for, <em>Re:Zero</em> is a good test, because it takes the usual wish and makes it hurt. Many series are available in English as e-books even when the paper editions are hard to find.</p>
    `,
  },

  manhwa: {
    slug: 'manhwa',
    title: 'Manhwa and the Webtoon Revolution: How Korea Reinvented Comics',
    subtitle: 'From a newspaper cartoon in 1909 to a comic made for the phone',
    readingTime: 4,
    body: `
<p>Manhwa (만화) is the Korean word for comics. It shares its origin with the Japanese <em>manga</em> and the Chinese <em>manhua</em>, and in Korea it means comics of any kind. Abroad it means Korean ones, and these days most often the webtoon: a comic in colour, read by scrolling down a screen. That format is barely two decades old. The comics are much older.</p>

<h2>Newspaper beginnings</h2>
<p>The usual starting point is 1909, when Lee Do-yeong’s cartoons appeared in the newspaper <em>Daehan Minbo</em>. They were political, and the authorities noticed. Some were removed, and the paper itself was closed in 1910, the year Japan annexed Korea. Comics continued under colonial rule within narrow limits.</p>
<p>After the Korean War, cheap comics were one of the few entertainments that most people could afford. They were read above all in <em>manhwabang</em>, comic rooms where a small sum bought a seat and a pile of books. Kim Seong-hwan’s <em>Gobau</em>, a newspaper strip about an old man with a single hair, commented on Korean life from the 1950s until 2000.</p>

<h2>Censorship and rivals</h2>
<p>Military governments from the 1960s onwards had comics examined before publication, and campaigns against them as harmful to children came round regularly. Artists learned to stay with safe subjects. Even in 1997 a well-known artist, Lee Hyun-se, was prosecuted over <em>Mythology of the Heavens</em>, and it was 2003 before the Supreme Court cleared the work.</p>
<p>Japanese popular culture was officially shut out until the government began to lift its restrictions in 1998. In practice Japanese comics had long circulated in pirated copies, sometimes with the names changed to Korean ones. Readers knew the style well, and Korean artists were competing with it.</p>

<h2>The screen turns sideways</h2>
<p>The financial crisis of 1997 hurt publishers badly, and rental shops had already made it hard to sell books. At the same moment South Korea was acquiring some of the fastest home internet in the world. Artists began to put comics on their own web pages, and a web page scrolls. Nobody had to plan the vertical comic. It was the shape of the window.</p>
<p>The portal Daum opened a comics section in 2003, and Naver followed in 2004. Kang Full’s love story <em>Sunjeong Manhwa</em>, one of the early successes, showed that a long, serious narrative could hold readers in this form. The comics were free, and the portals benefited from the visits. Later came payment for reading ahead, advertising inside the episodes, and a share for the artist.</p>

<h2>How a webtoon is read</h2>
<p>A manga page is seen whole. The eye takes in the large panel at the bottom before reading the small one at the top, and the artist plans for the moment of turning over. A webtoon has no page and no turn. It has distance. A long stretch of white or black delays the next picture, a fall can be drawn as a fall, and a surprise is hidden by being further down.</p>
<p>There are losses as well. Two events cannot easily be set side by side, and wide scenes are awkward on a narrow screen. When a webtoon is printed, somebody has to cut the strip into pages, and the timing seldom survives completely.</p>
<p>Colour is expected, episodes are often weekly, and many series are now made by studios in which writing, line work, colouring and backgrounds are separate jobs.</p>

<h2>Titles that travelled</h2>
<ul>
<li><strong><em>Tower of God</em></strong>, by SIU, has run on Naver since 2010, and was one of the first series that readers abroad followed in numbers.</li>
<li><strong><em>Solo Leveling</em></strong>, from Chugong’s web novel, was drawn by Jang Sung-rak, who signed as DUBU, and ran from 2018 to 2021. Its hero is the weakest of his profession until he alone is given a way to grow stronger.</li>
<li><strong><em>Cheese in the Trap</em></strong>, by Soonkki, is a university story about a young woman who suspects that a popular older student is not what everyone believes.</li>
</ul>
<p>Naver’s service opened in English in 2014 as LINE Webtoon, and it takes work from artists everywhere, so a webtoon today may well come from Canada or Indonesia. Japanese studios have adapted Korean series too. <em>Tower of God</em> and <em>The God of High School</em> were both on television in 2020, and <em>Solo Leveling</em> followed in 2024.</p>

<h2>Familiar plots</h2>
<p>Certain ideas appear so often that they have names. In a <em>hunter</em> story, gates open into dungeons full of monsters, and licensed professionals go in. In a <em>regression</em> story somebody dies or fails and wakes up years earlier, knowing what is coming. In one kind of romance, the heroine finds herself inside a novel she has read, usually as the character who comes to a bad end. All three have relatives in Japanese web fiction, and the two traditions borrow from each other freely.</p>

<h2>Where to start</h2>
<p>Read the first few episodes of anything on a phone, since that is what it was drawn for. <em>Solo Leveling</em> is the easiest introduction to action. <em>Tower of God</em> asks for more patience, looks rough at the beginning and rewards readers who like rules and betrayals. If neither appeals, try the romances and the stories of office life, which have at least as many readers in Korea and are less talked about elsewhere.</p>
    `,
  },

  events: {
    slug: 'events',
    resultTitle: 'Manga and Anime Conventions and Events: A Global Guide',
    title: 'Manga and Anime Events: The Conventions That Build a Global Community',
    subtitle: 'Comiket, Anime Expo, Japan Expo and others: how they began and what to expect',
    readingTime: 4,
    body: `
<p>Manga is read alone, and its readers have been looking for each other for a long time. This guide covers the best-known gatherings, how they started, and what it helps to know before going to one.</p>

<h2>Comiket</h2>
<p>The first Comic Market was held in Tokyo on 21 December 1975, in a hired conference room in the Toranomon district. Thirty-two groups had tables, and about seven hundred people came. The organisers belonged to a circle of young critics who wanted a place where amateurs could sell their own comics without anyone deciding who was good enough.</p>
<p>It is now held twice a year, in August and at the end of December, at Tokyo Big Sight. Shortly before the pandemic it recorded about 750,000 visits over four days. The figure counts entries, so somebody who came every day was counted four times. It is still an astonishing number of people buying home-made books.</p>
<p>The sellers are called <em>circles</em>, even when a circle is one person. Many sell comics about characters from existing series, which publishers for the most part tolerate. Others sell original stories, guides to railway stations, or research into subjects that nobody else has thought to print. Companies have an area of their own, but the heart of the event is still the rows of folding tables. The organisers are volunteers, and they like to say that there are no customers at Comiket, only participants.</p>

<h2>Industry shows in Japan</h2>
<p>Jump Festa, held each December at Makuhari Messe near Tokyo, belongs to Shueisha’s magazines. Voice actors appear on stage, original drawings are displayed, and news about coming series is announced. AnimeJapan, held in Tokyo in March, covers the whole animation business. It was formed in 2014 when two rival fairs merged, and it has days for the trade as well as for the public.</p>

<h2>Anime Expo</h2>
<p>Anime Expo began in 1992 at a hotel in San Jose, California, with about 1,750 people. It is now held in Los Angeles around the Fourth of July and is the best known of the North American conventions. Japanese studios bring first episodes and guests, and many announcements meant for English-speaking audiences are made there. The most popular talks fill early, and the queues are part of its reputation.</p>

<h2>Japan Expo</h2>
<p>France is one of the largest markets for manga outside Japan, and its main event reflects that. Japan Expo started in 1999 in the rooms of a Paris business school, with a few thousand visitors. It moved to the exhibition halls at Villepinte, north of the city, and before the pandemic was drawing around a quarter of a million visits over four days. It includes martial arts, music, food and traditional crafts alongside comics, and well-known mangaka have often been guests.</p>

<h2>World Cosplay Summit</h2>
<p>The summit in Nagoya started in 2003, when a local television station invited a handful of costumers from abroad. It has grown into a championship for national teams, who are chosen at events in their own countries. A team is judged on how its costumes are made and on a short performance in them. That second part surprises people. The winning costume has to survive a sword fight.</p>

<h2>When everything stopped</h2>
<p>Almost all of these events were cancelled in 2020. Several tried online versions, which worked for talks and announcements and less well for everything else. Comiket returned at the end of 2021 with limited numbers. The lesson for small publishers was a serious one, since many circles had depended on two weekends a year to sell what they printed.</p>

<h2>Going for the first time</h2>
<ul>
<li><strong>Check the ticket rules early.</strong> Many events sell tickets only in advance, for a named day.</li>
<li><strong>Take cash to Comiket,</strong> in small notes and coins. Most tables belong to private people.</li>
<li><strong>Ask before you photograph anyone.</strong> At Comiket cosplayers use set areas, and arriving in costume is not permitted, so there are changing rooms.</li>
<li><strong>Bring water and comfortable shoes.</strong> The summer Comiket takes place in the hottest part of the Tokyo year, and people are taken ill each time.</li>
<li><strong>Look at the tables nobody is queuing for.</strong> You can meet the person who made the book, which is the reason the whole thing was started.</li>
</ul>
<p>Dates, venues and prices change every year, so use the event’s own site for those.</p>

<h2>Smaller is often better</h2>
<p>Most towns of any size have a convention run by volunteers in a hotel or a university. There are fewer announcements there and more conversations. Seven hundred people in a hired room is how Comiket began, and it remains a very good size for finding someone who has read the same book.</p>
    `,
  },

  creators: {
    slug: 'creators',
    resultTitle: 'Manga and Anime Creators Who Changed Storytelling',
    title: 'The Creators of Manga and Anime: Visionaries Who Changed Storytelling Forever',
    subtitle: 'Nine artists, what each of them changed, and where to start reading',
    readingTime: 4,
    body: `
<p>A list of great names tells you little unless it says what they did. For each of the people below, this guide tries to name one thing that was different after them, and one book that shows it. The choice is a starting point, and there are pages for many more in the <a href="/wiki">reference section</a>.</p>

<h2>Osamu Tezuka: the long story</h2>
<p>Tezuka (1928–1989) trained as a doctor and drew an estimated 150,000 pages. Earlier comics for children had mostly been short and funny. Tezuka’s could be long, sad and complicated, with a cast of characters who turned up in different roles from book to book, like actors. <em>Astro Boy</em> also led to the first weekly half-hour animated series in Japan. The best place for an adult to begin is <em>Black Jack</em>, short stories about a brilliant surgeon without a licence.</p>

<h2>Moto Hagio: the inner voice</h2>
<p>In the 1970s Hagio and several other women of about the same age changed what comics for girls could be about. In <em>The Heart of Thomas</em> and <em>The Poe Clan</em>, thoughts float free of the balloons, panels overlap like memories, and the subject may be death, faith or eternal youth. A great deal of later manga that shows what a character is feeling, instead of saying it, uses methods worked out in those years.</p>

<h2>Rumiko Takahashi: the ensemble comedy</h2>
<p>Takahashi’s first hit, <em>Urusei Yatsura</em>, began in 1978 in a boys’ magazine, and there has scarcely been a year since without a new chapter of something. The pattern is a large cast of stubborn people, each wanting something the others prevent, and a misunderstanding that nobody will clear up. <em>Maison Ikkoku</em> applies it to adults and lets time pass. In 2019 Takahashi received the Grand Prix at the Angoulême festival in France, one of the highest honours in comics.</p>

<h2>Katsuhiro Otomo: the real city</h2>
<p>Before Otomo, a street in a manga was often a few lines behind the characters. In <em>Domu</em> and <em>Akira</em> it has pipes, windows, cracks and weight, and when it is destroyed the reader knows what has been lost. Otomo’s people were a surprise as well: they looked Japanese and ordinary at a time when heroes did not. Start with <em>Domu</em>, which is complete in one volume.</p>

<h2>Akira Toriyama: clarity</h2>
<p>Toriyama (1955–2024) could draw a fight in which every blow, distance and direction is understood at a glance. That is harder than detail, and most artists of battle manga since have studied how it is done. <em>Dragon Ball</em> is the famous example. <em>Dr. Slump</em>, the comedy that came before it, shows the same clean line used entirely for nonsense. Toriyama also designed the characters of the <em>Dragon Quest</em> games from 1986 onwards, including a certain smiling slime.</p>

<h2>Naoki Urasawa: suspense</h2>
<p>Urasawa’s thrillers, among them <em>Monster</em> and <em>20th Century Boys</em>, are built like good television, with several stories running at once and chapters that end a moment too soon. The skill that holds them together is drawing faces. A character who appears for four pages has a particular nose, a way of sitting and evidently a past.</p>

<h2>Hiromu Arakawa: the finished plan</h2>
<p>Arakawa grew up on a dairy farm in Hokkaido, and work, food and animals are treated with respect in all the books. <em>Fullmetal Alchemist</em> is admired for its construction. Rules set out in the first chapter are still in force in the last, and the ending pays for what came before. <em>Silver Spoon</em>, about an agricultural school, is less well known and just as good.</p>

<h2>Eiichiro Oda: patience</h2>
<p><em>One Piece</em> has been running since 1997 and has passed 1,100 chapters. What sets Oda apart is not only stamina. Details mentioned in passing come back hundreds of chapters later with a purpose, and readers have learned to watch for them. No other series has been trusted by so many people for so long to know where it is going.</p>

<h2>Hayao Miyazaki: the drawn world</h2>
<p>Miyazaki, born in 1941, is known for films, but <em>Nausicaä of the Valley of the Wind</em> was also a manga, drawn between 1982 and 1994, and it is longer, darker and less certain than the film made from its beginning. In both media the same attention goes to wind, machinery, meals and the way a child puts on shoes. <em>Spirited Away</em> and <em>The Boy and the Heron</em> each won an Academy Award. Retirement has been announced more than once.</p>

<h2>What they have in common</h2>
<p>Very little in style. Nearly all of them started very young, had an editor or an older artist who believed in them, and worked at a pace that would alarm a doctor. Several have spoken of that pace as something the next generation should be spared, and the longer breaks now taken by weekly artists suggest that somebody has been listening.</p>
    `,
  },

  shonen: {
    slug: 'shonen',
    resultTitle: 'Shōnen: The Genre Built on Friendship and Power',
    title: 'Shōnen: The Genre That Conquered the World with Friendship and Power',
    subtitle: 'Where the magazines came from, what the stories share, and which to read',
    readingTime: 3,
    body: `
<p>Shōnen (少年) means a boy, and a shōnen manga is one published in a magazine for boys. That is all the word strictly means. It is a label for a shelf, not for a kind of plot, and the shelf has always held baseball, cooking, detectives, ghosts and romantic comedy as well as fighting. In practice, when people abroad say shōnen they mean the battle stories, and this guide deals with both.</p>

<h2>Three magazines</h2>
<p><em>Weekly Shōnen Magazine</em> and <em>Weekly Shōnen Sunday</em> first appeared on the same day, 17 March 1959. In the 1960s <em>Magazine</em> led with tough, emotional sports stories, above all <em>Ashita no Joe</em>, whose boxer hero was followed by students and workers as well as children. <em>Sunday</em> became known for wit and lightness, and later for Rumiko Takahashi, Mitsuru Adachi and <em>Detective Conan</em>.</p>
<p><em>Weekly Shōnen Jump</em> arrived in 1968, when the established artists were already under contract elsewhere. It made the best of this by using newcomers and by asking its readers, with a postcard in each issue, which stories they liked. That habit became its method.</p>

<h2>Friendship, effort, victory</h2>
<p>The three words are often called the motto of <em>Jump</em>. Editors have said that it is less an instruction than a description of what popular stories tend to contain anyway. Not every series in the magazine contains all three, and some of the best were written to argue with them. As a summary of what sold, though, it has lasted very well.</p>

<h2>How a battle series works</h2>
<p>The parts are familiar, and each has a purpose.</p>
<ul>
<li><strong>A goal that can be said in one sentence.</strong> Luffy will be King of the Pirates. A reader who picks up any issue knows what the hero wants.</li>
<li><strong>A system.</strong> Whether it is chakra, Nen or curses, rules let a weaker fighter win by thinking, which is more interesting than winning by shouting.</li>
<li><strong>Training and tournaments.</strong> They bring in many characters quickly and let readers argue about who would beat whom.</li>
<li><strong>Rivals.</strong> The most important relationship is often with somebody who wants the same thing.</li>
</ul>
<p><em>Dragon Ball</em>, which ran from 1984 to 1995, is the series most often copied. It also shows the main weakness of the form. If each opponent has to be stronger than the last, sooner or later the numbers stop meaning anything. <em>Hunter x Hunter</em> and <em>JoJo’s Bizarre Adventure</em> are two well-known answers, since both make fights depend on odd abilities and quick thinking more than on strength.</p>

<h2>The so-called Big Three</h2>
<p><em>One Piece</em> began in 1997, <em>Naruto</em> in 1999 and <em>Bleach</em> in 2001. English-speaking fans grouped them because they ran side by side in <em>Jump</em> for a decade and were most people’s introduction to it. They are not much alike. <em>One Piece</em> is a travel story, <em>Naruto</em> is about a lonely child and the village that let him be lonely, and <em>Bleach</em> is remembered for its design: white space, black clothes, long entrances.</p>

<h2>After them</h2>
<p>Many later hits have been shorter. <em>Demon Slayer</em> finished in 23 volumes while it was at the height of its popularity, and <em>Jujutsu Kaisen</em> in 30. Important characters die in both. It would be wrong to call this new, because <em>Ashita no Joe</em> and <em>Fist of the North Star</em> were hardly gentle, but the willingness to stop has been welcomed by readers with limited shelf space.</p>
<p>Two other changes are worth noticing. Digital magazines, especially Shōnen Jump+, publish stories that might once have been thought unsuitable for boys. And the readers were never only boys. Women have drawn some of the best-known shōnen series, <em>Fullmetal Alchemist</em> and <em>Inuyasha</em> among them, and girls and women have long been a large part of the audience.</p>

<h2>Where to start</h2>
<ul>
<li><strong>A complete story of moderate length:</strong> <em>Fullmetal Alchemist</em>, 27 volumes, with an ending that had been prepared from the start.</li>
<li><strong>A quick one:</strong> <em>Demon Slayer</em>, 23 volumes that read fast.</li>
<li><strong>No fighting at all:</strong> <em>Slam Dunk</em> for basketball, or <em>Cross Game</em> for baseball and first love.</li>
<li><strong>A clever one:</strong> <em>Death Note</em>, a battle of wits fought almost entirely with plans.</li>
<li><strong>A long one:</strong> <em>One Piece</em>, if you have some years free.</li>
</ul>
    `,
  },

  seinen: {
    slug: 'seinen',
    title: 'Seinen Manga: The Adult Voice of the Medium\'s Greatest Ambitions',
    subtitle: 'What seinen means, the magazines behind it, and a few good places to begin',
    readingTime: 3,
    body: `
<p>Seinen (青年) means a young man, and a seinen manga is one published in a magazine for adult male readers. It is not a promise of violence, and it is not a synonym for serious. The category holds <em>Berserk</em>, and it also holds <em>What Did You Eat Yesterday?</em>, about two men in Tokyo and what one of them cooks for dinner.</p>

<h2>Readers who did not stop</h2>
<p>In the 1950s comics were supposed to be something one grew out of. The artists of the rental libraries, who called their work <em>gekiga</em>, had already shown that older teenagers would read darker and more realistic stories. By the late 1960s the children who had grown up with weekly magazines were at university or at work, and they were still reading.</p>
<p>Publishers followed them. <em>Manga Action</em> began in 1967 with <em>Lupin III</em> among its first series, and Shogakukan’s <em>Big Comic</em> in 1968. In its first year <em>Big Comic</em> started <em>Golgo 13</em>, Takao Saito’s stories about a silent assassin. They are still appearing, produced by Saito’s studio since his death in 2021, and in that year the series set the Guinness record for the most volumes of a single manga, with its 201st.</p>

<h2>Young magazines</h2>
<p>Around 1980 a second group of magazines aimed at men in their late teens and twenties: <em>Young Jump</em> in 1979, <em>Young Magazine</em> in 1980, then others with the same adjective. <em>Akira</em> ran in <em>Young Magazine</em> from 1982. Kodansha’s <em>Morning</em>, and its monthly companion <em>Afternoon</em>, became known for giving unusual artists time, and between them have published <em>Vagabond</em>, <em>Planetes</em>, <em>Mushishi</em> and <em>Blue Period</em>.</p>

<h2>What is different on the page</h2>
<p>One small sign is practical. Magazines for children print reading aids beside the difficult characters, and many magazines for adults leave most of them out. The other differences are matters of degree. The hero may be forty, have a job and be tired. A chapter may contain no event that could be described to a friend. Sex and violence are allowed, and so is a long conversation about a mortgage.</p>
<p>The boundary moves. <em>Vinland Saga</em> began in a boys’ weekly in 2005 and soon moved to <em>Afternoon</em>, where it had room to become a story about giving up violence. The creator’s intention had not changed. The shelf had.</p>

<h2>Five kinds, with examples</h2>
<ul>
<li><strong>Dark fantasy and history.</strong> Kentaro Miura’s <em>Berserk</em> follows a mercenary with an enormous sword and a great deal to grieve over. It was unfinished when Miura died in 2021 and is being continued by Miura’s friend Kouji Mori and the studio’s artists. It contains scenes of extreme violence, including sexual violence. <em>Vagabond</em> and <em>Kingdom</em> take their wars from history.</li>
<li><strong>Thrillers.</strong> In Naoki Urasawa’s <em>Monster</em> a surgeon saves a boy’s life and later learns what the boy has become.</li>
<li><strong>Science fiction.</strong> <em>Planetes</em> is about people who collect rubbish in orbit. <em>Ghost in the Shell</em> asks how much of a person could be replaced.</li>
<li><strong>Work and food.</strong> <em>Oishinbo</em> has explained Japanese cooking to its readers since 1983, usually by means of an argument between a father and son.</li>
<li><strong>Quiet books.</strong> <em>March Comes in Like a Lion</em> concerns a young professional shōgi player learning to be looked after, and <em>Yokohama Kaidashi Kikō</em> a robot who keeps a café while the sea rises.</li>
</ul>

<h2>Common misunderstandings</h2>
<p>Seinen is sometimes used to mean “the good ones”. Plenty of seinen manga is poor, and plenty of shōnen and shōjo is excellent. It is also used for any story that is dark, which is why <em>Chainsaw Man</em> and <em>Attack on Titan</em> are so often misfiled. Both were published for boys. And it is not a warning label. If you want to know whether a book is suitable for a particular reader, look at the publisher’s age rating and not at the name of the magazine.</p>
<p>Manga for adult women has its own magazines and is called <em>josei</em>. Many bookshops abroad put the two together, and readers lose nothing by doing the same.</p>

<h2>Where to start</h2>
<p>For a complete story with a strong plot, take <em>Monster</em>, 18 volumes. For something short, <em>Planetes</em>, complete in four. For a comedy with substance, <em>Delicious in Dungeon</em>, in which adventurers who have run out of money cook the monsters they meet. It is finished in 14 volumes and much sadder than it sounds. Leave <em>Berserk</em> until you know that you want it.</p>
    `,
  },
};

// Category guides live in this file rather than in data/, so the rewrite script
// never sees them. Their readings are fitted here instead — same composer, same
// arithmetic, so a guide is read exactly as a glossary entry is.
const READ_GUIDES: Record<string, Guide> = Object.fromEntries(
  Object.entries(GUIDES).map(([slug, guide]) => [
    slug,
    {
      ...guide,
      body: injectReading(guide.body, {
        title: guide.title,
        kind: 'guide',
        seed: guide.slug,
        written: writtenReading('guides', guide.slug),
        heading: 'The guide by its numbers',
      }),
    },
  ]),
);

export function getGuide(slug: string): Guide | null {
  return READ_GUIDES[slug] ?? null;
}

// Glossary entries and genres whose subject a section guide covers at length.
const GUIDE_FOR: Record<string, string> = {
  manga: 'manga',
  mangaka: 'creators',
  manhwa: 'manhwa',
  webtoon: 'manhwa',
  shonen: 'shonen',
  seinen: 'seinen',
  'light-novel': 'light-novels',
  comiket: 'events',
};

/** The section guide that covers a glossary term or genre, if one does. */
export function guideFor(slug: string): Guide | null {
  return getGuide(GUIDE_FOR[slug] ?? '');
}

export function getAllGuides(): Guide[] {
  return Object.values(READ_GUIDES);
}
