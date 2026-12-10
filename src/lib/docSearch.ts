import MiniSearch from 'minisearch';
import { docSearchConfig, docTopics, type DocTopic } from '../config/documentation';
import { sectionsOf, type DocSection } from './docSections';
import { excerpt, type ExcerptPart } from './excerpt';

/** A section a search found, best first, with an excerpt around the words found. */
export interface DocHit extends Omit<DocSection, 'text'> {
  readonly excerpt: readonly ExcerptPart[];
}

export interface DocSearch {
  /** The sections that contain every word of `query`, best first; none for an empty query. */
  search(query: string): DocHit[];
}

/**
 * An index of the documentation, built in the browser. A section matches only when it contains
 * every word, and a word also finds the longer words it starts (`cert` finds "certificate").
 */
export function createDocSearch(topics: readonly DocTopic[]): DocSearch {
  const sections = new Map(topics.flatMap(sectionsOf).map((section, index) => [String(index), section]));
  const index = new MiniSearch<DocSection & { readonly id: string }>({
    fields: ['topicTitle', 'heading', 'text'],
    searchOptions: { boost: docSearchConfig.boost, combineWith: 'AND', prefix: true },
  });
  index.addAll([...sections].map(([id, section]) => ({ ...section, id })));

  return {
    search(query) {
      if (query.trim() === '') return [];
      return index.search(query).flatMap((result) => {
        const section = sections.get(String(result.id));
        if (!section) return [];
        const { text, ...where } = section;
        return [{ ...where, excerpt: excerpt(text, result.terms, docSearchConfig.excerptLength) }];
      });
    },
  };
}

let shared: DocSearch | undefined;

/** The index of the site's documentation, built the first time it is needed in a visit. */
export function docSearch(): DocSearch {
  shared ??= createDocSearch(docTopics);
  return shared;
}
