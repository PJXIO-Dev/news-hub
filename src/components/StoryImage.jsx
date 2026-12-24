import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { resolveAsset } from '../lib/news.js';

// The frame holds its place until the picture arrives, so text below does not jump.
export default function StoryImage({ image, alt, frameClassName, onFail, size, video = false }) {
  const [failedSrc, setFailedSrc] = useState('');
  const [loadedSrc, setLoadedSrc] = useState('');
  const src = typeof image === 'string' ? resolveAsset(image.trim()) : '';
  if (!src || failedSrc === src) return null;
  const sized = size?.width > 0 && size?.height > 0;
  return <span className={`${frameClassName} photo-frame${sized ? ' is-sized' : ''}${loadedSrc === src ? ' is-loaded' : ''}`}
    style={sized ? { aspectRatio: `${size.width} / ${size.height}` } : undefined}><img src={src} alt={alt} loading="lazy" decoding="async" onLoad={() => setLoadedSrc(src)} onError={() => {
    setFailedSrc(src);
    onFail?.();
  }}/>{video && <span className="play-mark" aria-hidden="true"><Play/></span>}</span>;
}
