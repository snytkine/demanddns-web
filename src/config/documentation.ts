/**
 * The documentation topics. Each topic is a Markdown file in `src/content/documentation`, named
 * `<order>-<id>.md`, for example `06-blocklists.md`. The first line of the file is the title as a
 * level 2 heading. Files are shown in the order of their names, and the id is the address of the
 * topic: `/documentation/blocklists`. A new topic also needs a line in `descriptions` below.
 */
export interface DocText {
  readonly id: string;
  readonly title: string;
  readonly content: string;
}

export interface DocTopic extends DocText {
  /** What the topic explains, for the start page of the documentation and for search engines. */
  readonly description: string;
  /** The name of its file. */
  readonly file: string;
}

/** The start page of the documentation; every topic is below it. */
export const DOCS_PATH = '/documentation';

export function topicPath(id: string): string {
  return `${DOCS_PATH}/${id}`;
}

/** What each topic explains, by id: a sentence of at most 160 characters, which search engines show. */
const descriptions: Readonly<Record<string, string>> = {
  start: 'Set up Demand DNS: add a zone and records, choose the upstream servers and test your first DNS lookups.',
  accessibility:
    'Use Demand DNS with the keyboard alone or with a screen reader, with a list of every keyboard shortcut.',
  zones: 'Create DNS zones for your own domains and add A, AAAA, CNAME, MX, TXT, NS, SRV, PTR, CAA and HTTPS records.',
  export: 'Save your DNS zones, settings and Allow Lists to a file, as a backup or to move them to another computer.',
  upstream: 'Choose upstream DNS servers, the lookup strategy and the timeouts, and see how answers are cached.',
  'recursive-lookups':
    'Let Demand DNS ask the name servers of a domain itself, from the root servers down, without an upstream provider.',
  'local-names':
    'How Demand DNS answers private, reserved and home network names itself, such as .local and .lan, and how to change it.',
  secure: 'Encrypt your DNS queries with DNS over HTTPS, DNS over TLS or DNS over QUIC, with popular public resolvers.',
  dnssec: 'What DNSSEC protects against, how Demand DNS validates signatures and how to make exceptions.',
  rebinding: 'What DNS rebinding attacks are, how Demand DNS blocks them and how to allow a service you trust.',
  blocklists:
    'Block ads, trackers and malware for your whole network with DNS block lists: formats, updates and order.',
  'allow-lists': 'Keep domains reachable that a DNS block list blocks, with exact names or whole domains.',
  updates: 'How Demand DNS looks for new versions, what is sent when it does and how to switch automatic checks off.',
  uninstall: 'Remove Demand DNS and everything it saved from your computer, and what to change on your network first.',
  devices: 'Make phones, computers and the router on your network use Demand DNS as their DNS server.',
  ipv6: 'Why your devices should get the IPv6 address of your DNS server too, and how to set it in the router.',
  'local-mode': 'Use Demand DNS for one computer only: in Local mode no other device on the network can reach it.',
  pause: 'What happens when you pause or restart the DNS server, which caches a restart empties and when to use it.',
  logs: 'Read the DNS query log: results, sources, clients and DNSSEC outcomes, with search and filters.',
  tiers: 'Compare the free version and PRO of Demand DNS: zones, upstream servers, block lists and more.',
  linux:
    'Install Demand DNS on Ubuntu, what the package changes for port 53, and how it works next to systemd-resolved.',
  trouble: 'Solve common problems with Demand DNS, such as port 53 already in use or names that do not resolve.',
  certificates: 'Generate, upload and replace the HTTPS certificate of Demand DNS and trust it on other computers.',
  remote: 'Manage Demand DNS from a web browser on another computer: accounts, allowed addresses and HTTPS.',
  security: 'Keep your DNS server safe: why port 53 must not be open to the Internet and what to leave switched on.',
};

/** The id of a topic from the path of its file: `../x/06-blocklists.md` is `blocklists`. */
export function topicId(path: string): string {
  const file = path.slice(path.lastIndexOf('/') + 1).replace(/\.md$/, '');
  return file.replace(/^\d+-/, '');
}

/** The title of a topic: its first level 2 heading, or the id when the file has none. */
export function topicTitle(content: string, id: string): string {
  const heading = /^## (.+)$/m.exec(content);
  return heading?.[1]?.trim() ?? id;
}

/** Topics from the files of a folder, in the order of the file names. `files` maps a path to its text. */
export function buildTopics(files: Readonly<Record<string, string>>): readonly DocTopic[] {
  return Object.entries(files)
    .sort(([first], [second]) => first.localeCompare(second))
    .map(([path, content]) => {
      const id = topicId(path);
      const file = path.slice(path.lastIndexOf('/') + 1);
      return { id, title: topicTitle(content, id), content, description: descriptions[id] ?? '', file };
    });
}

const files = import.meta.glob<string>('../content/documentation/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
});

export const docTopics: readonly DocTopic[] = buildTopics(files);

/** How the documentation search ranks, shows and names what it finds. */
export const docSearchConfig = {
  /** How much a match in each field counts: a word in a topic's title outranks one in its text. */
  boost: { topicTitle: 3, heading: 2, text: 1 },
  /** About how many characters of a section a result shows around the first word found. */
  excerptLength: 160,
  /** The name of the search field and the text of its button. */
  label: 'Search documentation',
  placeholder: 'Search, for example: enable https',
  resultsLabel: 'Search results',
  /** The heading of the start page, over the list of topics. */
  overviewHeading: 'All topics',
  noResults: 'No results found',
  /** The parameter of the address that holds the search: `/documentation?q=enable+https`. */
  queryParam: 'q',
} as const;

/** The heading over the results of a search. */
export function resultsHeading(query: string): string {
  return `Search results for “${query}”`;
}

/** How many sections a search found, read out to screen readers. */
export function resultCount(count: number): string {
  return count === 1 ? '1 section found' : `${String(count)} sections found`;
}
