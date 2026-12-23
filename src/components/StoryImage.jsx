import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { resolveAsset } from '../lib/news.js';

// The frame holds its place until the picture arrives, so text below does not jump.
export default function StoryImage({ image, alt, frameClassName, onFail, video = false }) {
  const [failedSrc, setFailedSrc] = useState('');
  const [loadedSrc, setLoadedSrc] = useState('');
  const src = typeof image === 'string' ? resolveAsset(image.trim()) : '';
  if (!src || failedSrc === src) return null;
  return <span className={`${frameClassName} photo-frame${loadedSrc === src ? ' is-loaded' : ''}`}><img src={src} alt={alt} loading="lazy" decoding="async" onLoad={() => setLoadedSrc(src)} onError={() => {
    setFailedSrc(src);
    onFail?.();
  }}/>{video && <span className="play-mark" aria-hidden="true"><Play/></span>}</span>;
}
