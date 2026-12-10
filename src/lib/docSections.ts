import type { DocTopic } from '../config/documentation';
import { headingAnchors, parseMarkdown, plainText } from './markdownText';

/**
 * One section of a documentation topic as the search sees it: the topic it belongs to, its heading
 * (empty for the topic's introduction, the text before its first section) and its plain text.
 */
export interface DocSection {
  readonly topicId: string;
  readonly topicTitle: string;
  readonly heading: string;
  /** The `id` of the section's heading on the page; empty for the introduction. */
  readonly anchor: string;
  readonly text: string;
}

/** A topic split at its `###` headings. The `##` title is not part of any section's text. */
export function sectionsOf(topic: DocTopic): DocSection[] {
  const tree = parseMarkdown(topic.content);
  const anchors = headingAnchors(tree);
  const parts: { heading: string; anchor: string; texts: string[] }[] = [{ heading: '', anchor: '', texts: [] }];
  for (const node of tree.children) {
    if (node.type === 'heading' && node.depth <= 2) continue;
    if (node.type === 'heading' && node.depth === 3) {
      parts.push({ heading: plainText(node), anchor: anchors.get(node) ?? '', texts: [] });
    } else {
      parts.at(-1)?.texts.push(plainText(node));
    }
  }
  return parts
    .map((part) => ({
      topicId: topic.id,
      topicTitle: topic.title,
      heading: part.heading,
      anchor: part.anchor,
      text: part.texts.filter((text) => text !== '').join(' '),
    }))
    .filter((section) => section.heading !== '' || section.text !== '');
}
