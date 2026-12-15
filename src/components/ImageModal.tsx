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
 * close it. The page behind does not scroll while it is open.
 */
export function ImageModal({ src, alt, onClose }: ImageModalProps) {
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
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
    };
  }, [onClose]);

  const closeOnBackdrop = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  return createPortal(
    // A click on the dark backdrop closes the picture; it is a mouse shortcut, Escape does it from the keyboard.
    <div className="modal" role="presentation" onClick={closeOnBackdrop}>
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
