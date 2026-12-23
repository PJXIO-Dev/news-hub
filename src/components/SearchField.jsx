import React, { forwardRef } from 'react';
import { Search, X } from 'lucide-react';

export default forwardRef(function SearchField({ query, copy, onChange }, ref) {
  return (
    <form className="search-field" role="search" onSubmit={(event) => {
      event.preventDefault();
      // Results are already on screen: put the phone keyboard away.
      ref.current.blur();
    }}>
      <Search size={18} aria-hidden="true" />
      <input ref={ref} type="search" dir="auto" enterKeyHint="search" autoComplete="off" value={query}
        placeholder={copy.searchHint} aria-label={copy.dockSearch} onChange={(event) => onChange(event.target.value)} />
      {query && <button type="button" aria-label={copy.clearSearch} onClick={() => { onChange(''); ref.current.focus(); }}><X size={17} /></button>}
    </form>
  );
});
