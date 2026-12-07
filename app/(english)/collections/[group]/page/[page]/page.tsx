import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CollectionGroupView } from '@/components/CollectionGroupView';
import {
  COLLECTION_GROUPS,
  COLLECTION_PAGE_SIZE,
  getCollectionGroup,
  getObjectsInGroup,
  groupPageCount,
  imageUrl,
} from '@/lib/collections';
import { documentTitle, metaDescription } from '@/lib/seo';

export const revalidate = false;
export const dynamicParams = false;

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://catzye.com';

interface Props {
  params: Promise<{ group: string; page: string }>;
}

/** Page 1 lives at the group's own URL; only the later pages are enumerated here. */
export function generateStaticParams() {
  return COLLECTION_GROUPS.flatMap((g) =>
    Array.from({ length: groupPageCount(g.slug) - 1 }, (_, i) => ({ group: g.slug, page: String(i + 2) })),
  );
}

function resolve(group: string, pageStr: string) {
  const g = getCollectionGroup(group);
  const page = Number(pageStr);
  if (!g || !Number.isInteger(page) || page < 2 || page > groupPageCount(g.slug)) return null;
  return { g, page };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { group, page: pageStr } = await params;
  const r = resolve(group, pageStr);
  if (!r) return {};
  const { g, page } = r;
  const all = getObjectsInGroup(g.slug);
  const start = (page - 1) * COLLECTION_PAGE_SIZE;
  const shown = all.slice(start, start + COLLECTION_PAGE_SIZE);
  const title = `${g.title} in the Smithsonian — Page ${page}`;
  const description = metaDescription(
    `Pictures ${start + 1}–${start + shown.length} of ${all.length}. ${g.summary}`,
  );
  const url = `${BASE}/collections/${g.slug}/page/${page}`;
  return {
    title: documentTitle(title),
    description,
    alternates: { canonical: url },
    openGraph: {
      siteName: 'Catzye',
      locale: 'en_US',
      type: 'website',
      title,
      description,
      url,
      images: shown[0] ? [{ url: imageUrl(shown[0], 1200) }] : undefined,
    },
  };
}

export default async function CollectionGroupPagedPage({ params }: Props) {
  const { group, page } = await params;
  const r = resolve(group, page);
  if (!r) notFound();
  return <CollectionGroupView g={r.g} page={r.page} />;
}
