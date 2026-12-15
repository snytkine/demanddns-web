/**
 * The dot between two items on one line, as in "Version 1.0.1 · 5.0 MB". Screen readers hear a comma
 * instead of "middle dot", and the items do not run together: "Version 1.0.1, 5.0 MB".
 */
export function Separator() {
  return (
    <>
      <span className="visually-hidden">,</span> <span aria-hidden="true">·</span>{' '}
    </>
  );
}
