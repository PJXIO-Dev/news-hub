import React, { useEffect, useRef } from 'react';
import { CATEGORIES, tField } from '../data/newsData.js';

// Phone topic bar: one swipeable row that stays at the top of the screen.
export default function TopicChips({ selected, lang, label, onSelect }) {
  const row = useRef(null);
  useEffect(() => {
    const chip = row.current.querySelector('[aria-pressed=true]') || row.current.firstElementChild;
    const outer = row.current.getBoundingClientRect();
    const inner = chip.getBoundingClientRect();
    // Move only the row: scrollIntoView could also move the page.
    row.current.scrollBy({ left: inner.left + inner.width / 2 - (outer.left + outer.width / 2) });
  }, [selected, lang]);

  return (
    <div className="topic-chips" role="group" aria-label={label} ref={row}>
      {CATEGORIES.map(({ id, label: name, Icon }) => (
        <button key={id} type="button" aria-pressed={selected === id} onClick={() => onSelect(id)}>
          <span><Icon size={15} />{tField(name, lang)}</span>
        </button>
      ))}
    </div>
  );
}
