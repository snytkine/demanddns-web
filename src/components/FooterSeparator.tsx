/** The small diamond between two items of the footer. Only decoration, so screen readers skip it. */
export function FooterSeparator() {
  return (
    <svg className="footer__separator" viewBox="0 0 8 8" aria-hidden="true" focusable="false">
      <path d="M4 .5 7.5 4 4 7.5.5 4Z" />
    </svg>
  );
}
