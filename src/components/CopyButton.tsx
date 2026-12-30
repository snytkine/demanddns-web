import { useEffect, useState } from 'react';
import { COPY_MESSAGE_MS } from '../config/site';

interface CopyButtonProps {
  /** The text that goes to the clipboard. */
  readonly text: string;
  /** What the button does, as in "Copy email address": the button shows only an icon. */
  readonly label: string;
}

type CopyResult = 'copied' | 'failed';

const MESSAGES: Record<CopyResult, string> = { copied: 'Copied', failed: 'Could not copy' };

/** An icon button that copies a text and says next to it, for a moment, whether that worked. */
export function CopyButton({ text, label }: CopyButtonProps) {
  const [result, setResult] = useState<CopyResult>();

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => {
      setResult(undefined);
    }, COPY_MESSAGE_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [result]);

  const copy = async () => {
    try {
      // Rejects without permission, and is missing altogether on a page without HTTPS.
      await navigator.clipboard.writeText(text);
      setResult('copied');
    } catch {
      setResult('failed');
    }
  };

  return (
    <span className="copy">
      <button type="button" className="copy__button" aria-label={label} title={label} onClick={() => void copy()}>
        <svg className="copy__icon" viewBox="0 0 24 24" aria-hidden="true">
          {result === 'copied' ? (
            <path d="M5 12.5l4.500 4.500L19 7.500" />
          ) : (
            <>
              <rect x="9" y="9" width="11.500" height="11.500" rx="2.500" />
              <path d="M15 5.500V5a1.500 1.500 0 0 0-1.500-1.500H5A1.500 1.500 0 0 0 3.500 5v8.500A1.500 1.500 0 0 0 5 15h.500" />
            </>
          )}
        </svg>
      </button>
      {/* Always in the page: screen readers only announce changes of a status they already know. */}
      <span className="copy__status" role="status">
        {result && MESSAGES[result]}
      </span>
    </span>
  );
}
