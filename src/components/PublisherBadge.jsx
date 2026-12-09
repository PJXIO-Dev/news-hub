import React from 'react';
import { tField } from '../data/newsData.js';
import { formatRelative, getSourceStyle } from '../lib/news.js';

export function VerifiedCheck() {
  return (
    <svg
      className="h-3.5 w-3.5 shrink-0 text-verified"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-label="Verified publisher"
    >
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export default function PublisherBadge({ source, publishedAt, lang = 'en', compact = false }) {
  const style = getSourceStyle(source);
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <span
        className={`flex shrink-0 items-center justify-center rounded-full font-display font-bold text-white ${
          compact ? 'h-8 w-8 text-[10px]' : 'h-9 w-9 text-[11px]'
        }`}
        style={{ backgroundColor: style.bg }}
      >
        {style.monogram}
      </span>
      <div className="min-w-0 leading-tight text-start">
        <div className="flex items-center gap-1">
          <span className="truncate font-display text-[13.5px] font-semibold text-ink dark:text-[#eef3f0]">
            {tField(source?.name, lang)}
          </span>
          <VerifiedCheck />
        </div>
        <span className="block text-[11.5px] text-muted dark:text-[#96a39d]">
          {formatRelative(publishedAt, lang)}
        </span>
      </div>
    </div>
  );
}
