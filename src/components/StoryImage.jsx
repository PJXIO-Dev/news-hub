import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { resolveAsset } from '../lib/news.js';

export default function StoryImage({ image, alt, frameClassName, onFail, video = false }) {
  const [failedSrc, setFailedSrc] = useState('');
  const [loadedSrc, setLoadedSrc] = useState('');
  const src = typeof image === 'string' ? resolveAsset(image.trim()) : '';
  if (!src || failedSrc === src) return null;
  return <span className={video ? `${frameClassName} has-play` : frameClassName}><img src={src} alt={alt} loading="lazy" decoding="async" onLoad={() => setLoadedSrc(src)} onError={() => {
    setFailedSrc(src);
    onFail?.();
  }}/>{video && loadedSrc === src && <span className="play-mark" aria-hidden="true"><Play/></span>}</span>;
}
