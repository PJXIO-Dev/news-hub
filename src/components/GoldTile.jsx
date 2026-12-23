import React from 'react';
import { Gem, TrendingDown, TrendingUp } from 'lucide-react';
import { formatRelative } from '../lib/news.js';

export default function GoldTile({ gold, copy, lang, now, onOpen }) {
  const { story, price, change, percent, sarPerGram } = gold;
  const money = (value) => value.toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sign = change < 0 ? '−' : '+';
  const Trend = change < 0 ? TrendingDown : TrendingUp;
  return (
    <button type="button" className="gold-tile" onClick={() => onOpen(story)}>
      <span className="topic-icon tone-gold"><Gem size={17} /></span>
      <span className="gold-label">
        <b>{copy.goldPrice}</b>
        <time dateTime={story.publishedAt}>{formatRelative(story.publishedAt, lang, now)}</time>
      </span>
      <span className="gold-values">
        <span><b dir="ltr">${money(price)}</b> {copy.perOunce}</span>
        <span>
          <span dir="ltr" className={`gold-change ${change < 0 ? 'is-down' : 'is-up'}`}>
            <Trend size={13} aria-hidden="true" />{sign}{money(Math.abs(percent))}%
          </span>
          {sarPerGram !== null && <span>{money(sarPerGram)} {copy.sarPerGram}</span>}
        </span>
      </span>
    </button>
  );
}
