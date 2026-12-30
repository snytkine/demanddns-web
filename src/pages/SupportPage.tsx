import { CopyButton } from '../components/CopyButton';
import { Markdown } from '../components/Markdown';
import { SUPPORT_EMAIL } from '../config/site';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import contact from '../content/support-contact.md?raw';
import issues from '../content/support.md?raw';

/** Support page: where to report bugs and ask for features, and the email address for questions. */
export function SupportPage() {
  useDocumentTitle('Support');
  return (
    <article className="glass panel prose">
      <Markdown content={issues} />
      <Markdown content={contact} />
      <p className="support-email">
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
        <CopyButton text={SUPPORT_EMAIL} label="Copy email address" />
      </p>
    </article>
  );
}
