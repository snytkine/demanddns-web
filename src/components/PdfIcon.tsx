/** A page with the letters PDF, for a button whose text already names it, so it is hidden from screen readers. */
export function PdfIcon() {
  return (
    <svg className="pdf-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 10V4a2 2 0 0 1 2-2h7.5L19 6.5V10M14 2v5h5" />
      <path d="M3 21v-7h2a2 2 0 0 1 0 4.2H3M10 14v7h1.3a2.7 2.7 0 0 0 2.7-2.7v-1.6a2.7 2.7 0 0 0-2.7-2.7ZM18 21v-7h3.5M18 17.5h3" />
    </svg>
  );
}
