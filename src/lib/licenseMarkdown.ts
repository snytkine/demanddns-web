/**
 * The license of the app as Markdown. The text file is an unchanged copy of the LICENSE.txt that ships
 * with the app, so updating the page only takes copying the new file; the markup is added here.
 */
export function licenseMarkdown(text: string): string {
  const [title = '', ...lines] = text.trim().split(/\r?\n/);
  const body = lines.map((line, index) => {
    if (/^\d+\. [A-Z][^a-z]*$/.test(line)) return `## ${line}`;
    // Two lines of text in a row stay two lines; Markdown would join them.
    return line !== '' && !line.startsWith('- ') && lines[index + 1] ? `${line}  ` : line;
  });
  return [`# App license`, '', `**${title}**`, ...body].join('\n');
}
