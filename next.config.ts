import type { NextConfig } from 'next';
import { GUIDE_ONLY_CATEGORIES } from './lib/types';
import retired from './data/retired.json';
import { SHELF_TAGS } from './lib/tag-slug';

const config: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    // A transformed image is billed once per transformation and again for every
    // regional cache write, and the sources never change — the edition is
    // frozen in data/*.json and article images are immutable per deploy. A
    // one-day TTL therefore bought nothing but a fresh round of both every
    // morning; a year matches how often the underlying files actually move.
    minimumCacheTTL: 31536000,
    // Every width in these lists is a separately billed transformation of every
    // image. Nothing in the layout asks for more than a full-width hero (the
    // widest `sizes` is 100vw) so the 2048 and 3840 retina steps were paying
    // for pixels no viewport requests, and the small imageSizes below 64 are
    // unused — the narrowest fixed slot is the 80px thumbnail.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [64, 96, 128, 256, 384],
    qualities: [75],
    // No remote images remain: the guides' stock photographs were replaced
    // by drawn covers, so no outside host is allowed through the optimiser.
  },
  async redirects() {
    // Seven sections never carried a text; their archives rendered empty and
    // noindexed themselves. Each keeps a hand-written guide, so the archive
    // URL hands the reader to it rather than to an empty page.
    const guideOnly = GUIDE_ONLY_CATEGORIES.flatMap(({ slug }) => [
      { source: `/${slug}`, destination: `/${slug}/guide`, permanent: true },
      { source: `/${slug}/page/:page`, destination: `/${slug}/guide`, permanent: true },
      { source: `/${slug}/feed.xml`, destination: '/feed.xml', permanent: true },
    ]);
    // Texts written by a generation API were withdrawn on 2026-12-16 (see
    // data/retired.json): each address hands the reader to the series or section
    // it belonged to. The six invented staff bylines went with them; every text
    // is now signed by the site, which /about describes.
    const withdrawn = [
      ...retired.articles.map(({ slug, to }) => ({ source: `/article/${slug}`, destination: to, permanent: true })),
      ...retired.series.map(({ slug, to }) => ({ source: `/series/${slug}`, destination: to, permanent: true })),
      { source: '/author/:slug', destination: '/about', permanent: true },
      // Number and shelf tags list exactly what /number/<n> lists (lib/tag-slug.ts).
      { source: '/tag/number-:n(1|2|3|4|5|6|7|8|9|11|22|33)', destination: '/number/:n', permanent: true },
      ...Object.entries(SHELF_TAGS).map(([slug, n]) => ({ source: `/tag/${slug}`, destination: `/number/${n}`, permanent: true })),
      // Each archive now fits on one page (CATEGORY_PAGE_SIZE); the old page
      // addresses lead to it. Drop this if an archive ever passes 60 essays.
      { source: '/:category(manga|anime)/page/:n(\\d+)', destination: '/:category', permanent: true },
      // Tetsuwan Atom is Astro Boy's Japanese title; the hubs are one (lib/entity-canon.ts).
      { source: '/topic/tetsuwan-atom', destination: '/topic/astro-boy', permanent: true },
    ];
    return [
      ...guideOnly,
      ...withdrawn,
      // The daily column desk ran five days in July 2026. Its columns were
      // machine-written and are out of the index; the archive page listing only
      // them folds into the numerology reference.
      { source: '/numerology/daily', destination: '/numerology', permanent: true },
      // The weekly release calendar and the anime season guides were news
      // features: they went stale within months (a season still marked
      // "current" two seasons later) and a hand-written reference cannot keep
      // them true. Each lands on the nearest page that stays accurate.
      // A dated best-of list that had gone stale and wrong; the starter list
      // replaces it.
      { source: '/guides/best-manga-2025', destination: '/learn/twelve-manga-to-start-with', permanent: true },
      { source: '/calendar', destination: '/learn/where-to-read-manga-legally', permanent: true },
      { source: '/season/:season', destination: '/learn/manga-vs-anime-what-changes-in-adaptation', permanent: true },
      // Rankings retired: they sorted by a view counter that stopped moving when
      // reads left Postgres, so they were ordering the edition by noise. Their
      // URLs are permanent redirects rather than 404s because they were linked
      // and crawled for months.
      { source: '/trending', destination: '/', permanent: true },
      { source: '/:category/popular', destination: '/:category', permanent: true },
      { source: '/:category/popular/page/:page', destination: '/:category/page/:page', permanent: true },
    ];
  },
};

export default config;
