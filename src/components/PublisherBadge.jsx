import React, { useState } from 'react';
import { tField } from '../data/newsData.js';
import { isXHost } from '../lib/links.js';
import { formatRelative } from '../lib/news.js';
import { getSourceStyle } from '../lib/source.js';

// Every X account shares one favicon, so X posts show the account's initials
// with this small mark instead.
function XMark() {
  return (
    <svg className="publisher-x" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z" />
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

// Brand icon of the publisher's site (Kitco, CNBC…).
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

export default function PublisherBadge({ source, publishedAt, lang = 'en', now, children }) {
  const style = getSourceStyle(source);
  const host = hostOf(source?.url);
  const onX = isXHost(host);
  const icon = onX || NO_ICON_HOSTS.has(host) ? '' : brandIcon(host);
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
        {onX && <XMark />}
      </span>
      <span className="publisher-copy">
        <span className="publisher-name"><bdi>{tField(source?.name, lang)}</bdi></span>
        <span className="publisher-meta"><time dateTime={publishedAt}>{formatRelative(publishedAt, lang, now)}</time>{children}</span>
      </span>
    </div>
  );
}
