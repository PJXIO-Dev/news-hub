import React, { useState } from 'react';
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

// Publisher site host, without a leading www. Empty when the URL is unusable.
function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

// Brand icon of the publisher's site (X logo, Kitco, CNBC…).
function brandIcon(host) {
  return host ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64` : '';
}

// Icons that vanish on the dark cards: dark glyphs on transparency, or near-black discs.
// Measured against the dark card colour; add a host here if its icon reads badly.
const PLATED_HOSTS = new Set([
  'aiexplorershub.com',
  'alyaum.com',
  'arabnews.com',
  'neuroai.site',
  'theedgemalaysia.com',
  'toolhalla.ai',
]);

// Hosts the favicon service has no icon for: the letter circle reads better than its generic globe.
const NO_ICON_HOSTS = new Set([
  'agibytes.net',
  'news.bloomberglaw.com',
]);

export default function PublisherBadge({ source, publishedAt, lang = 'en' }) {
  const style = getSourceStyle(source);
  const host = hostOf(source?.url);
  const icon = NO_ICON_HOSTS.has(host) ? '' : brandIcon(host);
  const [failed, setFailed] = useState('');
  const showIcon = Boolean(icon) && failed !== icon;

  return (
    <div className="publisher">
      <span
        className={`publisher-mark${showIcon ? ' has-icon' : ''}${showIcon && PLATED_HOSTS.has(host) ? ' needs-plate' : ''}`}
        style={showIcon ? undefined : { backgroundColor: style.bg }}
      >
        {showIcon ? (
          <img
            className="publisher-icon"
            src={icon}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setFailed(icon)}
          />
        ) : style.monogram}
      </span>
      <span className="publisher-copy">
        <span className="publisher-name"><bdi>{tField(source?.name, lang)}</bdi><VerifiedCheck /></span>
        <time dateTime={publishedAt}>{formatRelative(publishedAt, lang)}</time>
      </span>
    </div>
  );
}
