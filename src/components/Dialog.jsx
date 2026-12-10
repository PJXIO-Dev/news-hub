import React, { useEffect, useRef } from 'react';

export default function Dialog({ children, onClose, label, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    const previousOverflow = document.body.style.overflow;
    node.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      node.close();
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
