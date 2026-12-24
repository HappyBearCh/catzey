// AdSense is switched on by one variable, NEXT_PUBLIC_ADSENSE_CLIENT, holding
// the publisher ID as AdSense prints it ("ca-pub-" and sixteen digits). The
// loader script, /ads.txt and the advertising section of the privacy policy all
// read it from here, so none of them can be live without the others. Anything
// that is not a well-formed ID counts as unset.
const raw = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? '').trim();

export const ADSENSE_CLIENT: string | null = /^ca-pub-\d{16}$/.test(raw) ? raw : null;

/** The ads.txt line AdSense asks for; f08c47fec0942fa0 is Google's own ID. */
export const ADS_TXT: string | null = ADSENSE_CLIENT
  ? `google.com, ${ADSENSE_CLIENT.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`
  : null;
