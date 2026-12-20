import React, { useState } from 'react';

// The site's own player: a plain video element with the device's native
// controls, so phones get their familiar full-screen player.
export default function VideoPlayer({ src, poster, title, onFail }) {
  const [ready, setReady] = useState(false);
  return (
    <div className={`reader-player${ready ? ' is-ready' : ''}`}>
      <video
        className="reader-player-video"
        src={src}
        poster={poster || undefined}
        title={title}
        controls
        playsInline
        preload="metadata"
        referrerPolicy="no-referrer"
        onLoadedData={() => setReady(true)}
        onError={onFail}
      />
    </div>
  );
}
