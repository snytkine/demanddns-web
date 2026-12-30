import { DOCS_PATH, docTopics, topicPath } from './documentation';

export interface SitePage {
  readonly path: string;
  /** The name of the page in the title of the browser tab; the home page has `site.homeTitle`. */
  readonly title?: string;
  /** What search engines show under the title: one or two sentences, different for every page. */
  readonly description: string;
  /**
   * The files and folders with the text of the page; their last commit dates the page in the sitemap.
   */
  readonly sources: readonly string[];
  /** The page shows releases of the app, so a new release changes it too. */
  readonly showsReleases?: true;
  /** The page has no content yet, so the sitemap leaves it out. */
  readonly comingSoon?: true;
}

/**
 * Every page of the site. The build makes an HTML file and an entry of sitemap.xml for each, so a page
 * that is missing here is not found by search engines. A test compares this list with the routes.
 */
export const pages: readonly SitePage[] = [
  {
    path: '/',
    description:
      'Demand DNS is a DNS server for macOS, Windows and Linux that you host on your own network and manage from a clean graphical interface.',
    sources: ['src/content/home.md', 'src/content/home-preview.md', 'src/content/cards'],
  },
  {
    path: '/features',
    title: 'Features',
    description:
      'What Demand DNS can do: your own DNS zones, encrypted upstream servers, caching, DNSSEC, block lists and more, in the free version and in PRO.',
    sources: ['src/content/features.md'],
  },
  {
    path: DOCS_PATH,
    title: 'Documentation',
    description:
      'How to set up and use Demand DNS: zones and records, upstream servers, DNSSEC, block lists, logs, remote administration and troubleshooting.',
    sources: ['src/content/documentation.md', 'src/config/documentation.ts'],
  },
  ...docTopics.map((topic) => ({
    path: topicPath(topic.id),
    title: `${topic.title} — Documentation`,
    description: topic.description,
    sources: [`src/content/documentation/${topic.file}`],
  })),
  {
    path: '/tutorials',
    title: 'Tutorials',
    description: 'Tutorials for Demand DNS, the DNS server for your own network with a graphical interface.',
    sources: ['src/content/tutorials.md'],
    comingSoon: true,
  },
  {
    path: '/download',
    title: 'Download',
    description:
      'Download Demand DNS for macOS, for Windows 10 or later or for Linux (Ubuntu 22.04 or later), and run a DNS server on your own computer.',
    sources: ['src/content/download.md', 'src/content/download-notes.md'],
    showsReleases: true,
  },
  {
    path: '/support',
    title: 'Support',
    description:
      'Get help with Demand DNS: report a bug or request a feature on GitHub, or send us your questions about the app by email.',
    sources: ['src/content/support.md', 'src/content/support-contact.md'],
  },
  {
    path: '/release-notes',
    title: 'Release notes',
    description: 'What is new in each version of Demand DNS: new features, improvements and fixes, newest first.',
    sources: ['src/content/release-notes.md'],
    showsReleases: true,
  },
  {
    path: '/privacy',
    title: 'Privacy',
    description: 'What the website demanddns.com collects about its visitors, why, and how to opt out.',
    sources: ['src/content/privacy.md'],
  },
  {
    path: '/app-license',
    title: 'App license',
    description: 'The license agreement of the Demand DNS app. It covers the free version and PRO.',
    sources: ['src/content/app-license.txt'],
  },
  {
    path: '/app-privacy',
    title: 'App privacy',
    description:
      'What the Demand DNS app stores on your computer and for how long, what it sends over the Internet, and how to delete your data.',
    sources: ['src/content/app-privacy.md'],
  },
];

/** The pages search engines are told about. */
export const sitemapPages: readonly SitePage[] = pages.filter((page) => !page.comingSoon);

export function findPage(path: string): SitePage | undefined {
  return pages.find((page) => page.path === path);
}
