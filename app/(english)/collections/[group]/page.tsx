import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CollectionGroupView } from '@/components/CollectionGroupView';
import { COLLECTION_GROUPS, getCollectionGroup, getObjectsInGroup, imageUrl } from '@/lib/collections';
import { documentTitle, metaDescription } from '@/lib/seo';

export const revalidate = false;
export const dynamicParams = false;

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://catzye.com';

interface Props {
  params: Promise<{ group: string }>;
}

export function generateStaticParams() {
  return COLLECTION_GROUPS.map((g) => ({ group: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = getCollectionGroup((await params).group);
  if (!g) return {};
  const title = `${g.title} in the Smithsonian`;
  const description = metaDescription(g.summary);
  const first = getObjectsInGroup(g.slug)[0];
  return {
    title: documentTitle(title),
    description,
    alternates: { canonical: `${BASE}/collections/${g.slug}` },
    openGraph: {
      siteName: 'Catzye',
      locale: 'en_US',
      type: 'website',
      title,
      description,
      url: `${BASE}/collections/${g.slug}`,
      images: first ? [{ url: imageUrl(first, 1200) }] : undefined,
    },
  };
}

export default async function CollectionGroupPage({ params }: Props) {
  const g = getCollectionGroup((await params).group);
  if (!g) notFound();
  return <CollectionGroupView g={g} page={1} />;
}
