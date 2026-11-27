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
