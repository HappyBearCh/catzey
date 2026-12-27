export interface CategoryMilestone {
  year: string;
  event: string;
}

export interface CategoryInfo {
  slug: string;
  intro: string;
  history: CategoryMilestone[];
  facts: string[];
  notableWorks: string[];
}

// Only sections with an archive page of their own show these notes.
export const CATEGORY_INFO: Record<string, CategoryInfo> = {
  manga: {
    slug: 'manga',
    intro:
      "Manga is the Japanese word for comics. Most of it is drawn in black and white, serialised in magazines or apps, read from right to left and collected in small paperbacks. The essays here look closely at single works and at how they reached their readers.",
    history: [
      { year: '1814', event: "The first volume of Hokusai Manga appears. It is a book of sketches and not a comic, but it makes the word widely known." },
      { year: '1902', event: "Rakuten Kitazawa begins drawing the comic supplement Jiji Manga for the newspaper Jiji Shinpō." },
      { year: '1947', event: "Shin Takarajima, drawn by the eighteen-year-old Osamu Tezuka, becomes a bestseller among cheap books for children." },
      { year: '1959', event: "Weekly Shōnen Magazine and Weekly Shōnen Sunday are launched on the same day, 17 March." },
      { year: '1968', event: "Weekly Shōnen Jump and Big Comic begin, one for boys and the other for grown men." },
      { year: '1995', event: "Weekly Shōnen Jump reaches its record printing, 6.53 million copies of a single issue." },
      { year: '2019', event: "Digital comics earn more than printed ones in Japan for the first time." },
    ],
    facts: [
      "In a Japanese edition the spine is on the right, so what looks like the back cover is the front.",
      "Terms such as shōnen, shōjo, seinen and josei describe the magazine a story ran in, not its subject.",
      "A weekly chapter is usually a little under twenty pages, and most artists need assistants to finish one in time.",
      "Golgo 13 passed Kochikame in 2021 as the manga with the most volumes, and it is still going.",
      "Many sound effects are drawn as part of the picture, which is why translators often leave them in place and add a small note.",
    ],
    notableWorks: ["Akira", "Astro Boy", "Berserk", "Dragon Ball", "Fullmetal Alchemist", "Nana", "One Piece", "The Rose of Versailles"],
  },

  anime: {
    slug: 'anime',
    intro:
      "Anime is animation from Japan. A great deal of it is adapted from manga, and the essays here are mostly about that crossing: what a voice, a colour or a pause adds to a drawing, and what it takes away.",
    history: [
      { year: '1917', event: "Ōten Shimokawa, Jun’ichi Kōuchi and Seitarō Kitayama release the first Japanese animated films to be shown in cinemas." },
      { year: '1945', event: "Momotarō: Sacred Sailors, made for the navy, is Japan’s first feature-length animated film." },
      { year: '1958', event: "The studio now called Toei Animation releases The White Snake Enchantress, the first Japanese animated feature in colour." },
      { year: '1963', event: "Astro Boy begins on 1 January, a half-hour episode every week." },
      { year: '1985', event: "Studio Ghibli is founded, a year after Nausicaä of the Valley of the Wind." },
      { year: '1995', event: "Neon Genesis Evangelion begins on television." },
      { year: '2003', event: "Spirited Away receives the Academy Award for best animated feature." },
      { year: '2025', event: "Demon Slayer: Infinity Castle becomes the highest-earning anime film worldwide, a place its predecessor Mugen Train had held since 2020." },
    ],
    facts: [
      "In Japan the word anime covers all animation, including films made abroad.",
      "Holding one drawing for several frames began as a way to save money and became a style.",
      "Most series are paid for by a group of companies called a production committee, and the studio often owns little or none of the result.",
      "A second season may never come, however popular the first was, if the partners who paid for it have what they wanted.",
      "The oldest Japanese animated film known to survive is Namakura Gatana, a short comedy of 1917 about a blunt sword.",
    ],
    notableWorks: ["Astro Boy", "Nausicaä of the Valley of the Wind", "Akira", "Ghost in the Shell", "Neon Genesis Evangelion", "Fullmetal Alchemist", "Mushishi", "Attack on Titan"],
  },
};
