import React from 'react';
import { tField } from '../data/newsData.js';
import { formatRelative, getSourceStyle } from '../lib/news.js';

function VerifiedCheck() {
  return (
    <svg className="verified-tick" viewBox="0 0 20 20" fill="currentColor" aria-label="Verified publisher">
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export default function PublisherBadge({ source, publishedAt, lang = 'en' }) {
  const style = getSourceStyle(source);
  return (
    <div className="publisher">
      <span className="publisher-mark" style={{ backgroundColor: style.bg }}>{style.monogram}</span>
      <span className="publisher-copy">
        <span className="publisher-name"><bdi>{tField(source?.name, lang)}</bdi><VerifiedCheck /></span>
        <time dateTime={publishedAt}>{formatRelative(publishedAt, lang)}</time>
      </span>
    </div>
  );
}
