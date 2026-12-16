// The byline.
//
// Every text on Catzye is signed by the site
// itself. The six named "editors" it used to rotate through were invented
// personas with invented careers; a reader, and Google's misrepresentation
// policy, are owed a byline that says who is actually behind the page. Their
// old /author/<slug> addresses redirect to /about (see next.config.ts).

export interface Byline {
  name: string;
  /** Site-relative page that says who stands behind the byline. */
  path: string;
}

export const BYLINE: Byline = { name: 'Catzye', path: '/about' };
