import React from 'react';
import { LayoutGrid, Newspaper } from 'lucide-react';

export default function BottomDock({ copy, onFeed, onTopics }) {
  return <nav className="mobile-nav" aria-label={copy.newsHub}>
    <button aria-current="page" onClick={onFeed}><Newspaper/>{copy.feed}</button>
    <button onClick={onTopics}><LayoutGrid/>{copy.topics}</button>
  </nav>;
}
