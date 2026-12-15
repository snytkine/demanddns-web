import { useEffect, useRef, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';

interface ImageModalProps {
  /** The full-size picture. */
  readonly src: string;
  /** Says what the picture shows; it is also the name of the dialog. */
  readonly alt: string;
  readonly onClose: () => void;
}

/**
 * A picture at full size over the page. Escape, the close button and a click outside the picture
 * close it. While it is open the page behind neither scrolls nor can be reached by Tab or a screen
 * reader (`inert`); when it closes, the focus goes back where it was, such as the screenshot.
 */
export function ImageModal({ src, alt, onClose }: ImageModalProps) {
  const closeButton = useRef<HTMLButtonElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const opener = document.activeElement;
    const page = Array.from(document.body.children).filter(
      (element) => element !== backdrop.current && !element.hasAttribute('inert'),
    );
    for (const element of page) element.setAttribute('inert', '');
    closeButton.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      // The close button is the only control, so Tab stays on it.
      if (event.key === 'Tab') {
        event.preventDefault();
        closeButton.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', onKeyDown);
      for (const element of page) element.removeAttribute('inert');
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [onClose]);

  const closeOnBackdrop = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  return createPortal(
    // A click on the dark backdrop closes the picture; it is a mouse shortcut, Escape does it from the keyboard.
    <div ref={backdrop} className="modal" role="presentation" onClick={closeOnBackdrop}>
      <div className="modal__dialog" role="dialog" aria-modal="true" aria-label={alt}>
        <figure className="modal__figure">
          <img className="modal__image" src={src} alt={alt} />
          <figcaption className="modal__caption">{alt}</figcaption>
        </figure>
        <button ref={closeButton} type="button" className="modal__close" aria-label="Close" onClick={onClose}>
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </div>,
    document.body,
  );
}
