import React, { useEffect, useState } from 'react';
import { resolveAsset } from '../lib/news.js';

// Absolute URLs (https, http, protocol-relative, data) pass through resolveAsset.
// Relative paths stay relative to the site base. Empty, null, and non-strings render nothing.
export function storyImageSrc(image) {
  if (typeof image !== 'string') return '';
  return resolveAsset(image.trim());
}

export function useStoryImage(image) {
  const src = storyImageSrc(image);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return {
    src,
    show: Boolean(src) && !failed,
    onError: () => setFailed(true),
  };
}

// Renders nothing when the story has no image, or when that image fails to load.
export default function StoryImage({ image, alt, className, frameClassName }) {
  const { src, show, onError } = useStoryImage(image);
  if (!show) return null;

  return (
    <div className={frameClassName}>
      <img src={src} alt={alt} onError={onError} className={className} />
    </div>
  );
}
