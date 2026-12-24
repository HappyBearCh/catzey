import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_URL, breadcrumbLd } from '@/lib/seo';
import { ADSENSE_CLIENT } from '@/lib/adsense';

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://catzye.com';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How Catzye handles your data: what analytics and hosting collect, which cookies are set, what stays in your browser, and how to opt out.',
  alternates: { canonical: `${BASE}/privacy` },
  openGraph: {
    siteName: 'Catzye',
    locale: 'en_US',
    type: 'website',
    title: 'Privacy Policy | Catzye',
    description: 'How Catzye handles your data: what analytics and hosting collect, which cookies are set, what stays in your browser, and how to opt out.',
    url: `${BASE}/privacy`,
    images: [{ url: `/og?title=${encodeURIComponent('Privacy Policy')}`, width: 1200, height: 630 }],
  },
};

const pageLd = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Privacy Policy',
  url: `${SITE_URL}/privacy`,
  isPartOf: { '@id': `${SITE_URL}/#website` },
};

const crumbs = breadcrumbLd([
  { name: 'Home', url: SITE_URL },
  { name: 'Privacy Policy', url: `${SITE_URL}/privacy` },
]);

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-wide mb-2">Privacy Policy</h1>
      <p className="eyebrow mb-8">What is collected, by whom, and how to refuse it</p>
      <div className="article-prose text-gray-800 dark:text-gray-200">
        <p>
          You can read all of Catzye without an account, and the site keeps no database of its
          visitors. It does use a small number of outside services, and some of them receive
          information about your visit. This page lists them.
        </p>

        <h2>Analytics</h2>
        <p>
          Catzye uses Google Analytics to see which pages are read and how readers find them.
          It sets cookies in your browser (their names begin with <code>_ga</code>) that tell one
          browser from another, and sends Google the pages you visit, the page that referred you,
          your approximate location, and your browser and device type. Google explains{' '}
          <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">
            how it uses information from sites that use its services
          </a>
          . To opt out, block or delete the cookies in your browser, or install Google&apos;s{' '}
          <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">
            Analytics opt-out add-on
          </a>
          .
        </p>
        <p>
          Vercel Speed Insights also measures how quickly pages load. It does not use cookies.
        </p>

        {/* Shown only while the AdSense script is actually on the page. */}
        {ADSENSE_CLIENT && (
          <>
            <h2>Advertising</h2>
            <p>
              Catzye shows advertisements served by Google AdSense. Third-party vendors,
              including Google, use cookies to serve ads based on your earlier visits to this
              site or to other sites. Google&apos;s advertising cookies let it and its partners
              choose ads on that basis.
            </p>
            <ul>
              <li>
                You can turn off personalised advertising in{' '}
                <a href="https://adssettings.google.com/" target="_blank" rel="noopener">
                  Google&apos;s Ads Settings
                </a>
                .
              </li>
              <li>
                You can opt out of many other vendors&apos; personalised advertising at{' '}
                <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener">
                  aboutads.info
                </a>
                .
              </li>
            </ul>
            <p>
              Advertisers have no say in what Catzye publishes; see the{' '}
              <Link href="/editorial-policy">editorial policy</Link>.
            </p>
          </>
        )}

        <h2>Images from other sites</h2>
        <p>
          Creator portraits are loaded from Wikimedia Commons, and the museum objects in{' '}
          <Link href="/collections">Before manga</Link> from the Smithsonian. When a page shows
          one, your browser requests it from that institution, which receives your IP address as
          any website you visit does.
        </p>

        <h2>Hosting</h2>
        <p>
          The site is hosted on Vercel, whose infrastructure processes standard technical request
          data (such as IP addresses) to serve the site and protect it from abuse, as described
          in Vercel&apos;s own privacy documentation.
        </p>

        <h2>What stays on your device</h2>
        <p>
          Your saved articles and your light or dark theme are kept in your browser&apos;s local
          storage. Clearing the site&apos;s data in your browser removes them.
        </p>

        <h2>Former newsletter subscribers</h2>
        <p>
          The newsletter has closed and no further emails will be sent. The unsubscribe link in
          any old email still works and confirms this.
        </p>

        <h2>Questions</h2>
        <p>
          If you have questions about your data, including a request that any record of a former
          newsletter subscription be deleted, reach us through the{' '}
          <Link href="/contact">contact page</Link>.
        </p>
      </div>
    </div>
  );
}
