import React, { useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Radio } from 'lucide-react';
import { tField, topicFor } from '../data/newsData.js';
import { cardPostText } from '../lib/news.js';

export default function PopularDeck({ articles, lang, copy, onOpen }) {
  const [index, setIndex] = useState(0);
  const start = useRef(null);
  const swiped = useRef(false);
  if (!articles.length) return null;
  const current = index % articles.length;
  const story = articles[current];
  const number = (n) => n.toLocaleString(lang, { minimumIntegerDigits: 2 });
  const move = (step) => setIndex((i) => (i + articles.length + step) % articles.length);

  return (
    <section className="trending" aria-label={copy.popularNews}
      onPointerDown={(e) => { swiped.current = false; start.current = [e.clientX, e.clientY]; }}
      onPointerCancel={() => { start.current = null; }}
      onPointerUp={(e) => {
        if (!start.current) return;
        const dx = e.clientX - start.current[0];
        const dy = e.clientY - start.current[1];
        start.current = null;
        if (Math.abs(dx) < 38 || Math.abs(dx) <= Math.abs(dy)) return;
        swiped.current = true;
        move((dx < 0) === (lang === 'en') ? 1 : -1);
      }}
      onClickCapture={(e) => { if (swiped.current) { e.stopPropagation(); swiped.current = false; } }}>
      <div className="feature-top">
        <h2><Radio size={17}/>{copy.popularNews}</h2>
        <span className="slide-count" dir="ltr">{number(current + 1)} <span>/ {number(articles.length)}</span></span>
      </div>
      <button className="feature-story" onClick={() => onOpen(story.id)} aria-live="polite">
        <span key={story.id} className="feature-copy">
          <span className="feature-topic">{tField(topicFor(story.category)?.label, lang)}</span>
          <p className="story-title" dir="auto">{cardPostText(story, lang)}</p>
        </span>
      </button>
      <div className="feature-foot">
        <button className="feature-link" onClick={() => onOpen(story.id)}>{copy.readStory}<ArrowUpRight size={15}/></button>
        {articles.length > 1 && <div className="slide-controls">
          <button aria-label={copy.previous} onClick={() => move(-1)}><ChevronLeft/></button>
          <button aria-label={copy.next} onClick={() => move(1)}><ChevronRight/></button>
        </div>}
      </div>
    </section>
  );
}
