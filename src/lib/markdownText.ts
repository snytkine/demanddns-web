import type { Heading, Nodes, Root } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfmFromMarkdown } from 'mdast-util-gfm';
import { toString } from 'mdast-util-to-string';
import { gfm } from 'micromark-extension-gfm';
import { anchorsFor } from './anchors';

/** Parses Markdown the way the pages render it, tables included. */
export function parseMarkdown(markdown: string): Root {
  return fromMarkdown(markdown, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] });
}

// Nodes whose children are blocks of their own: their texts are joined with a space, so the words
// of two table cells or list items never run together.
const BLOCK_CONTAINERS = new Set<Nodes['type']>(['root', 'list', 'listItem', 'table', 'tableRow', 'blockquote']);

/** The text of a node as it reads, without Markdown. Code stays; pictures are left out. */
export function plainText(node: Nodes): string {
  const text =
    BLOCK_CONTAINERS.has(node.type) && 'children' in node
      ? node.children.map((child: Nodes) => plainText(child)).join(' ')
      : toString(node, { includeImageAlt: false });
  return text.replace(/\s+/g, ' ').trim();
}

function collectHeadings(node: Nodes, found: Heading[]): void {
  if (node.type === 'heading') {
    found.push(node);
    return;
  }
  if ('children' in node) for (const child of node.children) collectHeadings(child, found);
}

/** The anchor of every heading of a page, from its text; see {@link anchorsFor}. */
export function headingAnchors(tree: Root): Map<Heading, string> {
  const headings: Heading[] = [];
  collectHeadings(tree, headings);
  const anchors = anchorsFor(headings.map((heading) => plainText(heading)));
  return new Map(headings.map((heading, index) => [heading, anchors[index] ?? '']));
}

/** A remark plugin that gives every heading its anchor as its `id`, so a link can open that heading. */
export function remarkHeadingIds() {
  return (tree: Root): void => {
    for (const [heading, id] of headingAnchors(tree)) {
      heading.data = { ...heading.data, hProperties: { ...heading.data?.hProperties, id } };
    }
  };
}
