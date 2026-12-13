import { describe, expect, it } from 'vitest';
import { docTopics, type DocTopic } from '../config/documentation';
import { createDocSearch, docSearch, type DocHit } from './docSearch';

function where(hit: DocHit): string {
  return `${hit.topicId}#${hit.anchor}`;
}

const topics: DocTopic[] = [
  {
    id: 'notes',
    title: 'Notes',
    content:
      '## Notes\n\nGeneral text.\n\n### Pets\n\nThe server keeps a cat and a dog.\n\n### Food\n\nThe cat eats fish.',
  },
  { id: 'cats', title: 'Cats', content: '## Cats\n\nEverything about these animals.' },
];

describe('createDocSearch', () => {
  it('finds only the sections that contain all the words', () => {
    const search = createDocSearch(topics);

    expect(search.search('cat dog').map(where)).toEqual(['notes#pets']);
    expect(search.search('cat fish').map(where)).toEqual(['notes#food']);
    expect(search.search('cat elephant')).toEqual([]);
  });

  it('finds longer words that start with a word', () => {
    expect(createDocSearch(topics).search('serv').map(where)).toEqual(['notes#pets']);
  });

  it('ranks a match in the title of a topic before one in the text', () => {
    expect(createDocSearch(topics).search('cats')[0]).toMatchObject({ topicId: 'cats', topicTitle: 'Cats' });
  });

  it('gives the place of a section and an excerpt with the words marked', () => {
    const [hit] = createDocSearch(topics).search('dog');

    expect(hit).toEqual({
      topicId: 'notes',
      topicTitle: 'Notes',
      heading: 'Pets',
      anchor: 'pets',
      excerpt: [
        { text: 'The server keeps a cat and a ', found: false },
        { text: 'dog', found: true },
        { text: '.', found: false },
      ],
    });
  });

  it('finds nothing for an empty search and takes what is typed as plain words', () => {
    const search = createDocSearch(topics);

    expect(search.search('   ')).toEqual([]);
    expect(search.search('cat AND OR "fish"').map(where)).toEqual([]);
    expect(search.search('"fish" (cat)').map(where)).toEqual(['notes#food']);
  });
});

describe('docSearch', () => {
  it('indexes every topic of the documentation once', () => {
    expect(docSearch()).toBe(docSearch());
    for (const topic of docTopics) {
      expect(
        docSearch()
          .search(topic.title)
          .map((hit) => hit.topicId),
        topic.title,
      ).toContain(topic.id);
    }
  });

  it('finds commands and sections of the documentation', () => {
    expect(docSearch().search('certutil').map(where)).toContain(
      'certificates#trusting-the-certificate-authority-on-another-computer',
    );
    expect(docSearch().search('enable https')[0]).toMatchObject({ topicId: 'remote', anchor: 'enable-https' });
  });
});
