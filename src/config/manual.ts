/** The manual: the whole documentation as one PDF file. `npm run docs:pdf` makes it (see `build/manual.ts`). */
export const manual = {
  /** The file in `public`, which is served at the root of the site. */
  file: 'demanddns-manual.pdf',
  title: 'Demand DNS Manual',
  subtitle: 'How to set up and use Demand DNS, the DNS server for macOS, Windows and Linux',
  contentsTitle: 'Contents',
  /** The button on the documentation page. */
  linkText: 'Download Documentation in PDF format',
} as const;

/** Where the manual is served; the site may be below a path. */
export const manualUrl = `${import.meta.env.BASE_URL}${manual.file}`;
