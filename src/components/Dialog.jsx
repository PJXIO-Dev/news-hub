import React, { useEffect, useRef } from 'react';

// A modal <dialog> can lose its top-layer state when iOS Safari restores the
// tab after another app or tab was opened, leaving the sheet visible but its
// buttons unresponsive. Put it back in the top layer when the page returns.
function ensureModal(node) {
  if (document.visibilityState === 'hidden' || !node?.isConnected || !node.open) return;
  let modal = true;
  try { modal = node.matches(':modal'); } catch { /* Engines without :modal keep the current state. */ }
  if (modal) return;
  node.close();
  node.showModal();
}

export default function Dialog({ children, onClose, label, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    const previousOverflow = document.body.style.overflow;
    const resync = () => ensureModal(node);
    node.showModal();
    document.body.style.overflow = 'hidden';
    window.addEventListener('focus', resync);
    window.addEventListener('pageshow', resync);
    document.addEventListener('visibilitychange', resync);
    return () => {
      window.removeEventListener('focus', resync);
      window.removeEventListener('pageshow', resync);
      document.removeEventListener('visibilitychange', resync);
      if (node.open) node.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);
  return (
    <dialog ref={ref} className={`panel ${className}`} aria-label={label}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) {
        const r = ref.current.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose();
      } }}>
      {children}
    </dialog>
  );
}
