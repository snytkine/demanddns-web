/**
 * The documentation topics. Each topic is a Markdown file in `src/content/documentation`, named
 * `<order>-<id>.md`, for example `06-blocklists.md`. The first line of the file is the title as a
 * level 2 heading. Files are shown in the order of their names, and the id is the address of the
 * topic: `/documentation#blocklists`.
 */
export interface DocTopic {
  readonly id: string;
  readonly title: string;
  readonly content: string;
}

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
      return { id, title: topicTitle(content, id), content };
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
