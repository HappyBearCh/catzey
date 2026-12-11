import { Fragment, createElement, type ReactNode } from 'react';

/**
 * Marks runs of Japanese and Korean script with their language, so screen
 * readers pronounce them in that language and browsers choose a fitting font.
 *
 * Kana, kanji and Japanese punctuation are marked "ja": this is a Japanese
 * reference, and its kanji are Japanese names and titles. Hangul is "ko".
 * Spaces and Latin text between two Japanese runs end the run, so "鉄腕アトム
 * (Tetsuwan Atomu)" marks only the Japanese.
 */
const RUN = /[぀-ヿ㐀-䶿一-鿿々〆〜ー、。「-』！-／：-＠　]*[぀-ヿ㐀-䶿一-鿿々〆ー][぀-ヿ㐀-䶿一-鿿々〆〜ー、。「-』！-／：-＠　]*|[가-힯ᄀ-ᇿ㄰-㆏]+(?:\s+[가-힯ᄀ-ᇿ㄰-㆏]+)*/g;

const langOf = (run: string) => (/[가-힯ᄀ-ᇿ㄰-㆏]/.test(run) ? 'ko' : 'ja');

const HAS_CJK = /[぀-ヿ㐀-䶿一-鿿가-힯]/;
// Also true for character references to those characters, which some stored texts use.
const HAS_CJK_OR_REF = /[぀-ヿ㐀-䶿一-鿿가-힯]|&#(?:x[0-9a-f]{4,5}|\d{5});/i;

/** Character references to Japanese and Korean characters, as the characters. */
const decodeCjk = (text: string) =>
  text.replace(/&#(?:x([0-9a-f]{4,5})|(\d{5}));/gi, (m, hex: string | undefined, dec: string | undefined) => {
    const ch = String.fromCodePoint(hex ? parseInt(hex, 16) : parseInt(dec!, 10));
    return HAS_CJK.test(ch) || /[　-〿＀-￯]/.test(ch) ? ch : m;
  });

/** Wraps Japanese and Korean runs in the text of an HTML string. Tags and attributes are left alone. */
export function markLanguages(html: string): string;
export function markLanguages(html: string | null | undefined): string | null | undefined;
export function markLanguages(html: string | null | undefined): string | null | undefined {
  if (!html || !HAS_CJK_OR_REF.test(html)) return html;
  let out = '';
  // Depth inside elements whose text must not be touched: script, style, and
  // anything already carrying a lang attribute.
  const skip: string[] = [];
  for (const m of html.matchAll(/(<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>)|([^<]+|<)/g)) {
    const [tok, tag, text] = m;
    if (tag) {
      out += tag;
      if (tag.startsWith('<!--') || tag.endsWith('/>')) continue;
      const name = tag.match(/^<\/?([a-zA-Z0-9]+)/)![1].toLowerCase();
      if (/^(br|img|hr|input|meta|link|wbr|source)$/.test(name)) continue;
      if (tag[1] === '/') {
        if (skip.length && skip[skip.length - 1] === name) skip.pop();
      } else if (skip.length) {
        if (name === skip[skip.length - 1]) skip.push(name);
      } else if (name === 'script' || name === 'style' || /\slang=/.test(tag)) {
        skip.push(name);
      }
      continue;
    }
    out += skip.length ? tok : decodeCjk(text).replace(RUN, (run) => `<span lang="${langOf(run)}">${run}</span>`);
  }
  return out;
}

/** The same for plain text rendered by React: returns the text with its Japanese and Korean runs in spans. */
export function LangText({ text }: { text: string | null | undefined }): ReactNode {
  if (!text || !HAS_CJK.test(text)) return text ?? null;
  const parts: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(RUN)) {
    if (m.index! > last) parts.push(text.slice(last, m.index));
    parts.push(createElement('span', { key: m.index, lang: langOf(m[0]) }, m[0]));
    last = m.index! + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return createElement(Fragment, null, ...parts);
}
