import { useRef, useState } from 'react';
import { findScreenshot } from '../config/screenshots';
import { ImageModal } from './ImageModal';

interface ScreenshotProps {
  /** The name of the screenshot, as in `screenshot:dashboard`. */
  readonly name: string;
  /** Says what the picture shows. It is shown under the picture. */
  readonly alt: string;
}

/**
 * A small picture of the app that opens at full size in a modal when it is clicked. It is made of
 * inline elements only, so it can stand inside a paragraph of Markdown.
 */
export function Screenshot({ name, alt }: ScreenshotProps) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const files = findScreenshot(name);
  // A name nobody added a picture for leaves the text, not a broken image.
  if (!files) return <span className="screenshot screenshot--missing">{alt}</span>;

  const close = () => {
    setOpen(false);
    opener.current?.focus();
  };

  return (
    <span className="screenshot">
      <button
        ref={opener}
        type="button"
        className="screenshot__button"
        aria-label={`Enlarge the screenshot: ${alt}`}
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
        }}
      >
        <img className="screenshot__image" src={files.small} alt="" loading="lazy" />
      </button>
      <span className="screenshot__caption">{alt}</span>
      {open && <ImageModal src={files.full} alt={alt} onClose={close} />}
    </span>
  );
}
