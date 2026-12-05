// 画数 — Japanese stroke counts, and the name divination built on them.
//
// The rest of this reference reduces titles with Pythagorean numerology, which
// for manga means reducing an English string. "Attack on Titan" is a decision
// Kodansha USA made in 2012; 進撃の巨人 is what Isayama wrote. Reading the first
// and calling the result the work's number applies a Greek system to a Japanese
// object, and the site should not do that silently.
//
// 姓名判断 (seimei handan) is the system the culture in question actually uses:
// a name is divided into five figures derived from the stroke counts of its
// characters. It is used in Japan to choose children's names and — the reason it
// belongs here — to choose pen names. A mangaka's 筆名 is a constructed thing,
// and stroke count is one of the things it is constructed around. That makes
// this the one numerological reading on the site whose subject may genuinely
// have been built with the numbers in mind.
//
// The tables below are hand-entered, because a stroke count is a fact and a
// wrong one would be a fact printed wrongly. Anything not in them is not
// guessed: a string containing an uncounted character gets no reading at all,
// and `missingCharacters` reports what would need adding.

// ── Kanji ────────────────────────────────────────────────────────────────────
// Every kanji appearing in a Japanese title or native name in data/. Shinjitai
// forms are counted as written, not as their traditional equivalents: 撃 is 15
// even though 擊 is 17, because 撃 is what is on the cover.
const KANJI_STROKES: Record<string, number> = {
  一: 1,
  人: 2,
  三: 3, 下: 3, 大: 3, 川: 3, 山: 3, 女: 3, 子: 3, 小: 3, 士: 3, 上: 3, 久: 3, 刃: 3,
  今: 4, 内: 4, 日: 4, 井: 4, 太: 4, 友: 4, 介: 4, 月: 4, 少: 4,
  世: 5, 巨: 5, 田: 5, 矢: 5, 平: 5, 本: 5, 史: 5, 弘: 5,
  年: 6, 羽: 6, 向: 6, 弐: 6,
  形: 7, 谷: 7, 沢: 7, 尾: 7, 芥: 7, 見: 7, 克: 7, 吾: 7, 村: 7, 良: 7,
  金: 8, 呪: 8, 明: 8, 呼: 8, 幸: 8, 岸: 8, 斉: 8, 宗: 8, 直: 8, 武: 8, 奈: 8,
  紀: 9, 送: 9, 風: 9, 美: 9, 屋: 9, 海: 9, 栄: 9, 郎: 9, 廻: 9, 荒: 9, 浅: 9,
  洋: 9, 建: 9, 峠: 9, 城: 9, 彦: 9, 畑: 9, 哉: 9, 保: 9,
  鬼: 10, 師: 10, 宮: 10, 浦: 10, 耕: 10, 夏: 10, 高: 10, 帯: 10, 勉: 10, 時: 10,
  進: 11, 術: 11, 鳥: 11, 野: 11, 崎: 11, 堀: 11, 瓶: 11, 冨: 11, 健: 11,
  葬: 12, 創: 12, 越: 12, 晴: 12, 雄: 12, 場: 12, 達: 12, 博: 12,
  滅: 13, 戦: 13, 誠: 13, 遠: 13, 義: 13,
  僕: 14,
  撃: 15,
  鋼: 16, 錬: 16, 薬: 16, 諫: 16, 樹: 16, 樫: 16,
  聲: 17, 駿: 17, 優: 17,
  藤: 18,
  鐘: 20,

  // Added for the numbered sets in data/numbered-sets.json, which bring in the
  // counting kanji and a good deal of Buddhist and military vocabulary.
  二: 2, 七: 2, 八: 2, 十: 2, 力: 2,
  王: 4, 五: 4, 支: 4, 天: 4, 甲: 5, 四: 5, 皇: 9,
  柱: 9, 星: 9, 念: 8, 門: 8, 団: 6, 罪: 13,
  超: 12, 新: 13, 獣: 16, 遁: 12, 影: 15, 護: 20, 廷: 7,
  隊: 12, 幻: 4, 旅: 10,

  // Added for Yoshihiro Tatsumi and 劇画漂流 (A Drifting Life).
  巳: 3, 辰: 7, 画: 8, 流: 10, 漂: 14, 劇: 15,

  // Added for the October 2026 wiki batch: Tezuka, Araki, Furudate, Kui,
  // Hara, Ito, Shirahama, Sorachi, Shirow, Akasaka, Urushibara and their works.
  九: 2,
  手: 4, 木: 4,
  古: 5, 白: 5, 正: 5,
  伊: 6, 虫: 6,
  妙: 7, 呂: 7, 攻: 7, 告: 7, 赤: 7, 坂: 7,
  奇: 8, 治: 8, 空: 8, 知: 8, 英: 8,
  冒: 9, 飛: 9, 春: 9, 秋: 9,
  原: 10, 泰: 10, 浜: 10,
  険: 11, 殻: 11, 動: 11,
  腕: 12, 飯: 12, 帽: 12, 塚: 12,
  鉄: 13,
  銀: 14, 魂: 14, 様: 14, 漆: 14,
  諒: 15, 潤: 15, 鴎: 15,
  機: 16, 舘: 16,
  蟲: 18,

  // Added for Takahashi, Mizuki, Hagio, Ikeda, Suetsugu, Hotta, Hayashida
  // and their works.
  叉: 3,
  犬: 4, 水: 4,
  代: 5, 末: 5, 由: 5,
  池: 6, 次: 6,
  刻: 8, 夜: 8, 林: 8,
  留: 10,
  族: 11, 望: 11, 都: 11, 理: 11, 球: 11,
  萩: 12,
  碁: 13,
  橋: 16,

  // Added for 幽☆遊☆白書, 童夢, 銀の匙, シドニアの騎士, 不滅のあなたへ and
  // 魔法騎士レイアース.
  不: 4,
  法: 8,
  幽: 9,
  書: 10,
  匙: 11,
  遊: 12, 童: 12,
  夢: 13,
  騎: 18,
  魔: 21,

  // Added for Nagai, Matsumoto, Ishinomori, Umezu, Taniguchi, Adachi, Mori,
  // Itagaki, Yoshida and their works.
  乙: 1,
  口: 3,
  巴: 4,
  永: 5, 石: 5, 生: 5,
  充: 6, 吉: 6,
  町: 7, 図: 7,
  河: 8, 松: 8, 板: 8,
  室: 9, 垣: 9,
  教: 11, 章: 11,
  道: 12, 遥: 12, 奥: 12, 森: 12,
  嫁: 13, 零: 13, 楳: 13,
  語: 14, 豪: 14,
  薫: 16,

  // Added for Y. Takahashi, Buronson, Hara, Hōjō, Iwaaki and 火の鳥,
  // キャプテン翼, 北斗の拳 and 寄生獣.
  夫: 4, 斗: 4, 火: 4,
  北: 5, 司: 5,
  条: 7, 均: 7,
  岩: 8,
  拳: 10, 哲: 10,
  寄: 11,
  陽: 12, 尊: 12,
  論: 15,
  翼: 17,

  // Added for Aoyama, Watsuki, Kurumada, Shigeno, Kajiwara, Sadamoto and
  // 名探偵コナン, るろうに剣心, 聖闘士星矢 and 頭文字D.
  心: 4, 文: 4,
  名: 6, 字: 6, 行: 6,
  伸: 7, 宏: 7, 車: 7, 秀: 7,
  青: 8, 昌: 8, 和: 8,
  貞: 9,
  剣: 10, 剛: 10,
  探: 11, 偵: 11, 梶: 11,
  聖: 13,
  頭: 16,
  闘: 18,

  // Added for Akimoto, Takahashi, Shiina, Hatori, Unita, Hasegawa, Ishida and
  // こちら葛飾区亀有公園前派出所, 遊☆戯☆王, 君に届け, 桜蘭高校ホスト部,
  // はじめの一歩 and 東京喰種. 葛 is counted in its standard 12-stroke form.
  区: 4, 公: 4, 仁: 4,
  出: 5,
  有: 6, 宇: 6,
  君: 7, 希: 7,
  所: 8, 届: 8, 歩: 8, 東: 8, 京: 8, 長: 8,
  前: 9, 派: 9,
  桜: 10, 校: 10,
  亀: 11, 部: 11,
  葛: 12, 喰: 12, 椎: 12, 軽: 12, 葉: 12,
  飾: 13, 園: 13,
  種: 14,
  戯: 15, 穂: 15,
  蘭: 19,

  // Added for Fukumoto, Oku, Yagi, Shimizu and 賭博黙示録カイジ, はたらく細胞,
  // 日常, 鉄コン筋クリート, トーマの心臓 and 富江.
  広: 5, 示: 5,
  江: 6,
  胞: 9, 茜: 9,
  浩: 10,
  細: 11, 常: 11, 清: 11,
  富: 12, 筋: 12,
  福: 13,
  黙: 15,
  賭: 16, 録: 16,
  臓: 19,

  // Added for Yokoyari, Tatsu, Suzuki, Inagaki, Matsui, Matsumoto and
  // 【推しの子】, 約束のネバーランド, 暗殺教室 and 怪獣8号. 龍 is the form Tatsu
  // signs with, not 竜.
  也: 3,
  号: 5,
  束: 7,
  怪: 8, 征: 8,
  約: 9, 祐: 9,
  殺: 10,
  推: 11,
  暗: 13, 鈴: 13,
  槍: 14, 稲: 14,
  横: 15,
  龍: 16,

  // Added for Nakazawa, Kojima, Mizuki, Usui, Nakamura, Shirato, Matsumoto and
  // 子連れ狼, ガラスの仮面 and カムイ伝.
  夕: 3, 土: 3,
  中: 4,
  仮: 6, 伝: 6, 臼: 6, 光: 6,
  杏: 7,
  面: 9, 泉: 9,
  連: 10, 狼: 10, 島: 10,
  啓: 11,
  儀: 15,

  // Added for Samura, Fujishima, Takei, Mashima, Ōkubo, Shimura, Asō and
  // 無限の住人, ああっ女神さまっ, 放浪息子, ヲタクに恋は難しい, 僕だけがいない街
  // and 斉木楠雄のΨ難. The Ψ is skipped as a symbol, not counted.
  之: 3,
  住: 7, 沙: 7, 志: 7,
  放: 8, 周: 8,
  限: 9, 神: 9,
  浪: 10, 息: 10, 恋: 10, 真: 10,
  康: 11, 麻: 11,
  無: 12, 街: 12, 貴: 12,
  楠: 13,
  篤: 16,
  難: 18,

  // Added for Fujimaki, Hoshino, Kusanagi, Amagakure, Tsukuda, Saeki and 岳,
  // 海月姫, 黒子のバスケ, 暁のヨナ, 甘々と稲妻 and 食戟のソーマ.
  甘: 5,
  凪: 6,
  佐: 7, 伯: 7,
  岳: 8, 妻: 8, 忠: 8, 雨: 8, 附: 8,
  食: 9, 巻: 9, 俊: 9, 草: 9,
  姫: 10, 桂: 10,
  黒: 11,
  暁: 12, 戟: 12,
  隠: 14,

  // Added for Kariya, Hanasaki, Konomi and 美味しんぼ, きのう何食べた? and
  // さよなら絵梨.
  何: 7, 花: 7,
  味: 8,
  咲: 9,
  梨: 11, 許: 11,
  絵: 12, 雁: 12, 斐: 12,
  // Added for Arakawa, Haruba, Katō, Tabata and 四月は君の嘘, 五等分の花嫁,
  // 青の祓魔師, まじっく快斗 and アルスラーン戦記.
  分: 4,
  加: 5,
  快: 7,
  祓: 9,
  記: 10, 恵: 10, 畠: 10,
  基: 11,
  等: 12, 裕: 12,
  嘘: 14,
  // Added for Shimabukuro and 西洋骨董洋菓子店, ご近所物語 and 東京卍リベンジャーズ.
  卍: 6, 西: 6,
  近: 7,
  店: 8, 物: 8,
  骨: 10,
  菓: 11, 袋: 11,
  董: 12,
  // Added for Ichikawa, Ohtaka and 境界のRINNE, バオー来訪者 and 宝石の国.
  市: 5,
  来: 7, 忍: 7,
  者: 8, 宝: 8, 国: 8,
  界: 9,
  訪: 11,
  境: 14,
  // Added for Akamatsu, Midorikawa, Oshimi, Yamamoto and 炎炎ノ消防隊,
  // 魔人探偵脳噛ネウロ, 魔法先生ネギま!, 夏目友人帳 and 惡の華 (traditional 惡).
  目: 5,
  先: 6,
  防: 7,
  炎: 8, 押: 8,
  消: 10, 華: 10, 修: 10, 造: 10, 朗: 10,
  脳: 11, 帳: 11, 崇: 11,
  惡: 12,
  緑: 14,
  噛: 15,
  // Added for Shiibashi, Watase, Hino, Tanemura, Kitoh and 家庭教師ヒットマン,
  // ぬらりひょんの孫 and 神風怪盗ジャンヌ.
  家: 10, 庭: 10, 孫: 10, 莫: 10,
  盗: 11, 悠: 11, 菜: 11,
  渡: 12,
  寛: 13,
  樋: 15,
  瀬: 19,
  // Added for Yoshizumi, Tamura and 花より男子 and 電影少女.
  男: 7,
  渉: 11, 隆: 11,
  電: 13,
  // Added for Asagiri, Oh! great and 血界戦線, 血の轍, 妖しのセレス and 満月をさがして.
  血: 6,
  妖: 7,
  満: 12, 朝: 12,
  暮: 14, 維: 14,
  線: 15,
  轍: 19, 霧: 19,
  // Added for Nagasaki, coolkyousinnjya, Oshikiri and Suzuki.
  切: 4,
  央: 5,
  尚: 8,
  信: 9,
  蓮: 13,
  // Added for 地獄楽, 今際の国のアリス, 光が死んだ夏, 焼きたて!!ジャぱん,
  // 賀来ゆうじ, 小玉ユキ, 石黒正数 and the sets 十戒 and 五老星.
  玉: 5,
  地: 6, 死: 6, 老: 6,
  戒: 7,
  焼: 12, 賀: 12,
  楽: 13, 数: 13,
  獄: 14, 際: 14,
  // Added for その着せ替え人形は恋をする, 極主夫道, 咲坂伊緒, 高野苺,
  // 裏那圭, 十日草輔 and 福田晋一.
  主: 5,
  圭: 6,
  那: 7,
  苺: 8,
  晋: 10,
  着: 12, 替: 12, 極: 12,
  裏: 13,
  緒: 14, 輔: 14,
  // Added for 魔法使いの嫁, 地縛少年花子くん, 黒執事, 赤髪の白雪姫,
  // 会長はメイド様!, 月刊少女野崎くん, 眉月じゅん, 望月淳, 枢やな and 椿いづみ.
  刊: 5,
  会: 6,
  使: 8, 事: 8, 枢: 8,
  眉: 9,
  執: 11, 雪: 11, 淳: 11,
  椿: 13,
  髪: 14,
  縛: 16,
};

// ── Kana ─────────────────────────────────────────────────────────────────────
// Only the 46 base forms of each syllabary are listed. Voiced and semi-voiced
// kana are decomposed to their base plus a combining mark (NFD), and the marks
// add strokes by the standard convention: dakuten two, handakuten one. Small
// kana count as their full-size form, and the long vowel mark is one stroke.
// The obsolete ゐ is listed too, because Keiichi Arawi writes his name with it.
const HIRAGANA_STROKES: Record<string, number> = {
  あ: 3, い: 2, う: 2, え: 2, お: 3,
  か: 3, き: 4, く: 1, け: 3, こ: 2,
  さ: 3, し: 1, す: 2, せ: 2, そ: 1,
  た: 4, ち: 3, つ: 1, て: 1, と: 2,
  な: 4, に: 3, ぬ: 2, ね: 2, の: 1,
  は: 3, ひ: 1, ふ: 4, へ: 1, ほ: 4,
  ま: 3, み: 2, む: 3, め: 2, も: 3,
  や: 3, ゆ: 2, よ: 2,
  ら: 2, り: 2, る: 1, れ: 2, ろ: 1,
  わ: 2, を: 3, ん: 1,
  ゐ: 1,
};

const KATAKANA_STROKES: Record<string, number> = {
  ア: 2, イ: 2, ウ: 3, エ: 3, オ: 3,
  カ: 2, キ: 3, ク: 2, ケ: 3, コ: 2,
  サ: 3, シ: 3, ス: 2, セ: 2, ソ: 2,
  タ: 3, チ: 3, ツ: 3, テ: 3, ト: 2,
  ナ: 2, ニ: 2, ヌ: 2, ネ: 4, ノ: 1,
  ハ: 2, ヒ: 2, フ: 1, ヘ: 1, ホ: 4,
  マ: 2, ミ: 3, ム: 2, メ: 2, モ: 3,
  ヤ: 2, ユ: 2, ヨ: 3,
  ラ: 2, リ: 2, ル: 2, レ: 1, ロ: 3,
  ワ: 2, ヲ: 3, ン: 2,
};

/** Small kana are written with the same strokes as their full-size form. */
const SMALL_TO_LARGE: Record<string, string> = {
  ぁ: 'あ', ぃ: 'い', ぅ: 'う', ぇ: 'え', ぉ: 'お',
  っ: 'つ', ゃ: 'や', ゅ: 'ゆ', ょ: 'よ', ゎ: 'わ',
  ァ: 'ア', ィ: 'イ', ゥ: 'ウ', ェ: 'エ', ォ: 'オ',
  ッ: 'ツ', ャ: 'ヤ', ュ: 'ユ', ョ: 'ヨ', ヮ: 'ワ',
  ヵ: 'カ', ヶ: 'ケ',
};

const DAKUTEN = '゙';
const HANDAKUTEN = '゚';
const CHOONPU = 'ー';
/** The iteration mark repeats the preceding character, strokes included. */
const ITERATION = '々';

// Punctuation that sits inside the kana Unicode block but is not script: the
// middle dot separating parts of a transliterated foreign name, and the double
// hyphen. Neither carries strokes.
const KANA_PUNCTUATION = new Set(['・', '゠', '、', '。', '「', '」']);

/** Characters that carry no strokes because they are not Japanese script. */
function isCountable(ch: string): boolean {
  if (KANA_PUNCTUATION.has(ch)) return false;
  return /[぀-ヿ㐀-䶿一-鿿々]/.test(ch);
}

interface CountedChar {
  ch: string;
  strokes: number;
}

export interface StrokeCount {
  /** Total strokes across every countable character. */
  total: number;
  /** Per-character working, in order, for display. */
  chars: CountedChar[];
  /** Japanese characters with no entry in the tables. Non-empty means unusable. */
  missing: string[];
  /** Characters skipped because they are not Japanese script — digits, Latin. */
  skipped: string[];
}

/**
 * Count the strokes of a Japanese string.
 *
 * Two kinds of exclusion, kept apart on purpose. `skipped` holds characters that
 * carry no strokes because they are not Japanese script — the "20" in 20世紀少年
 * is not part of its 画数 by definition. `missing` holds Japanese characters the
 * tables do not know, which is ignorance rather than definition, and any string
 * with one is refused rather than under-counted.
 */
export function countStrokes(input: string): StrokeCount {
  const chars: CountedChar[] = [];
  const missing: string[] = [];
  const skipped: string[] = [];
  let previous: CountedChar | null = null;

  for (const ch of input) {
    if (ch === ITERATION) {
      if (previous) {
        const repeated: CountedChar = { ch, strokes: previous.strokes };
        chars.push(repeated);
        previous = repeated;
      } else {
        missing.push(ch);
      }
      continue;
    }

    if (!isCountable(ch)) {
      if (ch.trim()) skipped.push(ch);
      continue;
    }

    const strokes = strokesFor(ch);
    if (strokes === null) {
      missing.push(ch);
      continue;
    }
    const counted: CountedChar = { ch, strokes };
    chars.push(counted);
    previous = counted;
  }

  return {
    total: chars.reduce((sum, c) => sum + c.strokes, 0),
    chars,
    missing,
    skipped,
  };
}

function strokesFor(ch: string): number | null {
  const kanji = KANJI_STROKES[ch];
  if (kanji !== undefined) return kanji;

  // Voiced kana decompose into a base plus a combining mark; count the base and
  // add for the mark rather than listing seventy variants.
  const decomposed = ch.normalize('NFD');
  const base = SMALL_TO_LARGE[decomposed[0]] ?? decomposed[0];
  const marks = decomposed.slice(1);

  if (base === CHOONPU) return 1;

  const kana = HIRAGANA_STROKES[base] ?? KATAKANA_STROKES[base];
  if (kana === undefined) return null;

  let total = kana;
  for (const mark of marks) {
    if (mark === DAKUTEN) total += 2;
    else if (mark === HANDAKUTEN) total += 1;
    else return null;
  }
  return total;
}

/** The Japanese characters across a set of strings that the tables lack. */
export function missingCharacters(inputs: string[]): string[] {
  const missing = new Set<string>();
  for (const input of inputs) for (const ch of countStrokes(input).missing) missing.add(ch);
  return [...missing];
}

// ── 姓名判断 ──────────────────────────────────────────────────────────────────

export interface SeimeiReading {
  /** 天格 — the surname's strokes. Inherited, so read as what was handed down. */
  tenkaku: number;
  /** 人格 — last of the surname plus first of the given name. The core figure. */
  jinkaku: number;
  /** 地格 — the given name's strokes. What was chosen for the person. */
  chikaku: number;
  /** 外格 — the total less the core. How the name meets people outside it. */
  gaikaku: number;
  /** 総格 — every stroke in the name. */
  soukaku: number;
  surname: string;
  given: string;
}

/**
 * The five figures of seimei handan, for a native name written "姓 名".
 *
 * Returns null unless the name splits into two parts and every character can be
 * counted — a studio name, a mononym, or a name in hangul has no surname to
 * divide from a given name, and inventing the split would be worse than
 * printing nothing.
 */
export function readName(nativeName: string): SeimeiReading | null {
  const parts = (nativeName || '').trim().split(/[\s　]+/).filter(Boolean);
  if (parts.length !== 2) return null;

  const [surname, given] = parts;
  const surnameCount = countStrokes(surname);
  const givenCount = countStrokes(given);
  if (surnameCount.missing.length > 0 || givenCount.missing.length > 0) return null;
  if (surnameCount.chars.length === 0 || givenCount.chars.length === 0) return null;

  const tenkaku = surnameCount.total;
  const chikaku = givenCount.total;
  const soukaku = tenkaku + chikaku;
  const jinkaku =
    surnameCount.chars[surnameCount.chars.length - 1].strokes + givenCount.chars[0].strokes;

  return {
    tenkaku,
    jinkaku,
    chikaku,
    gaikaku: soukaku - jinkaku,
    soukaku,
    surname,
    given,
  };
}

/**
 * The total stroke count of a work's Japanese title.
 *
 * Only 総格 applies here. The five-figure split divides a *name* into inherited
 * and chosen halves, and a title has no surname — applying it anyway would
 * repeat exactly the category error this module exists to correct.
 */
export function readTitleStrokes(japaneseTitle: string): StrokeCount | null {
  const count = countStrokes(japaneseTitle);
  if (count.missing.length > 0 || count.chars.length === 0) return null;
  return count;
}

/** The Japanese string among a work's alternate titles, if it has one. */
export function findJapaneseTitle(altTitles: string[] | null | undefined): string | null {
  return (altTitles ?? []).find((t) => /[぀-ヿ一-鿿]/.test(t)) ?? null;
}
