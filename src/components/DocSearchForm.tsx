import { useState, type SyntheticEvent } from 'react';
import { docSearchConfig } from '../config/documentation';

interface DocSearchFormProps {
  /** The search that is shown, as the address has it; empty when none is. */
  readonly query: string;
  readonly onSearch: (words: string) => void;
  readonly onClear: () => void;
}

/** The search field of the Documentation page with its button. */
export function DocSearchForm({ query, onSearch, onClear }: DocSearchFormProps) {
  const [input, setInput] = useState(query);
  const [shown, setShown] = useState(query);
  // Going Back or Forward changes the search in the address; the field follows it.
  if (shown !== query) {
    setShown(query);
    setInput(query);
  }

  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    const words = input.trim();
    if (words === '') onClear();
    else onSearch(words);
  };

  return (
    <form className="docs__search" role="search" aria-label={docSearchConfig.label} onSubmit={submit}>
      <input
        type="search"
        className="docs__search-input"
        aria-label={docSearchConfig.label}
        placeholder={docSearchConfig.placeholder}
        value={input}
        onChange={(event) => {
          setInput(event.target.value);
          // The field's own clear button ends the search.
          if (event.target.value === '') onClear();
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Escape') return;
          setInput('');
          onClear();
        }}
      />
      <button type="submit" className="button button--primary docs__search-button">
        <svg className="docs__search-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" />
        </svg>
        {docSearchConfig.label}
      </button>
    </form>
  );
}
