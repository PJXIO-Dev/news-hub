import React, { useState } from 'react';
import { resolveAsset } from '../lib/news.js';

export default function StoryImage({ image, alt, frameClassName, onFail }) {
  const [failedSrc, setFailedSrc] = useState('');
  const src = typeof image === 'string' ? resolveAsset(image.trim()) : '';
  if (!src || failedSrc === src) return null;
  return <span className={frameClassName}><img src={src} alt={alt} loading="lazy" decoding="async" onError={() => {
    setFailedSrc(src);
    onFail?.();
  }}/></span>;
}
