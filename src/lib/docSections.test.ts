import { describe, expect, it } from 'vitest';
import { docTopics, type DocTopic } from '../config/documentation';
import { sectionsOf } from './docSections';

const topic: DocTopic = {
  id: 'remote',
  title: 'Remote administration',
  content: [
    '## Remote administration',
    '',
    'Manage the server from a **browser**.',
    '',
    '### Enable HTTPS',
    '',
    'Run this:',
    '',
    '```',
    'certutil -addstore -f Root',
    '```',
    '',
    '### Notes',
    '',
    'First.',
    '',
    '#### Detail',
    '',
    'Deeper.',
    '',
    '### Notes',
    '',
    'Second.',
  ].join('\n'),
};

describe('sectionsOf', () => {
  it('splits a topic at its ### headings, the text before them being its introduction', () => {
    expect(sectionsOf(topic)).toEqual([
      {
        topicId: 'remote',
        topicTitle: 'Remote administration',
        heading: '',
        anchor: '',
        text: 'Manage the server from a browser.',
      },
      {
        topicId: 'remote',
        topicTitle: 'Remote administration',
        heading: 'Enable HTTPS',
        anchor: 'enable-https',
        text: 'Run this: certutil -addstore -f Root',
      },
      {
        topicId: 'remote',
        topicTitle: 'Remote administration',
        heading: 'Notes',
        anchor: 'notes',
        text: 'First. Detail Deeper.',
      },
      { topicId: 'remote', topicTitle: 'Remote administration', heading: 'Notes', anchor: 'notes-2', text: 'Second.' },
    ]);
  });

  it('leaves out an introduction that has no text', () => {
    const sections = sectionsOf({ id: 'x', title: 'X', content: '## X\n\n### Only\n\nText.' });

    expect(sections.map((section) => section.heading)).toEqual(['Only']);
  });

  it('finds sections with text in every topic of the documentation', () => {
    for (const docTopic of docTopics) {
      const sections = sectionsOf(docTopic);
      expect(sections.length, docTopic.id).toBeGreaterThan(0);
      expect(
        sections.every((section) => section.text !== ''),
        docTopic.id,
      ).toBe(true);
      expect(sections.map((section) => section.text).join(' '), docTopic.id).not.toContain('**');
    }
  });
});
