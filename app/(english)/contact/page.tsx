import type { Metadata } from 'next';
import { SITE_URL, breadcrumbLd } from '@/lib/seo';
import Link from 'next/link';
import { X_HANDLE, X_URL } from '@/lib/social';

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://catzye.com';
const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? 'catzye.com@gmail.com';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch with Catzye: corrections, entries we are missing, arguments with a shelf, and image or rights inquiries.',
  alternates: { canonical: `${BASE}/contact` },
  openGraph: {
    siteName: 'Catzye',
    locale: 'en_US',
    type: 'website',
    title: 'Contact | Catzye',
    description: 'Get in touch with Catzye: corrections, entries we are missing, arguments with a shelf, and image or rights inquiries.',
    url: `${BASE}/contact`,
    images: [{ url: `/og?title=${encodeURIComponent('Contact')}`, width: 1200, height: 630 }],
  },
};

const pageLd = {
  '@context': 'https://schema.org',
  '@type': 'ContactPage',
  name: 'Contact',
  url: `${SITE_URL}/contact`,
  isPartOf: { '@id': `${SITE_URL}/#website` },
};

const crumbs = breadcrumbLd([
  { name: 'Home', url: SITE_URL },
  { name: 'Contact', url: `${SITE_URL}/contact` },
]);

export default function ContactPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-wide mb-2">Contact</h1>
      <p className="eyebrow mb-8">Corrections first, arguments welcome</p>
      <div className="article-prose text-gray-800 dark:text-gray-200">
        <p>
          The fastest way to reach us is by email:{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold">
            {CONTACT_EMAIL}
          </a>
        </p>
        <p>
          Catzye is also on X (Twitter) as{' '}
          <a href={X_URL} target="_blank" rel="me noopener">{X_HANDLE}</a>. For corrections,
          please use email.
        </p>

        <h2>Corrections</h2>
        <p>
          Spotted a factual error? Email us with the article link and what&apos;s wrong.
          Corrections are prioritized over all other mail. See our{' '}
          <Link href="/editorial-policy">editorial policy</Link> for how we handle them.
        </p>

        <h2>What helps</h2>
        <p>
          A link to the page, the sentence in question, and a source we can check: a
          publisher&apos;s listing, the magazine issue, an interview, a library catalogue record.
          A correction is made once it can be checked against something published, so a source
          is the quickest way to get one made.
        </p>

        <h2>Missing entries</h2>
        <p>
          A term the glossary does not define, a series the wiki has no page for, an explainer
          that should exist? Send it. Nothing gets added because a shelf looks thin. A text is
          written because it is worth writing, and then its title decides where it lands.
        </p>

        <h2>Arguments with a shelf</h2>
        <p>
          If a text reads wrong where it has been filed, say so. The arithmetic is not up for
          negotiation and neither is the filing rule, but{' '}
          <Link href="/numbers">what a shelf is taken to mean</Link> is editorial, and that part
          is worth arguing about. We will not move a text off its number; we will happily rewrite
          a shelf that describes its contents badly.
        </p>

        <h2>Rights &amp; image inquiries</h2>
        <p>
          If you are a rights holder with a question or concern about an image or excerpt used on
          Catzye, email us with the article link and we will review it promptly.
        </p>
        <p>
          The portraits on creator pages come from Wikimedia Commons under the free licence named
          in each caption, and are{' '}
          <Link href="/open-data#portraits">chosen as the Open Data page describes</Link>. If you
          are pictured, or took the photograph, and want it changed or removed here, write to us
          and we will take it down while we look into it.
        </p>

        <h2>Reusing our data</h2>
        <p>
          The library catalogue records, award lists and portrait credits behind many pages are
          described, with their sources and licences, on the{' '}
          <Link href="/open-data">Open Data</Link> page. Questions about reusing them are welcome.
        </p>
      </div>
    </div>
  );
}
