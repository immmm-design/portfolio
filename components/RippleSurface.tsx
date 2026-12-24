'use client';

import { useEffect, useRef } from 'react';

/** Background for its parent section that ripples under the cursor. Mouse only. */
export default function RippleSurface() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const host = layer?.parentElement;
    if (!layer || !host) return;
    const wanted = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    if (!wanted.matches) return;

    let cancelled = false;
    let unmount = () => {};
    // A fresh canvas per mount: a released WebGL context cannot be reused.
    const canvas = document.createElement('canvas');
    const start = async () => {
      try {
        const { mountRipples } = await import('@/lib/ripples');
        if (cancelled) return;
        layer.append(canvas);
        unmount = mountRipples(canvas, host);
      } catch {
        canvas.remove();
      }
    };
    // Nothing to load until there is a cursor to follow.
    host.addEventListener('pointermove', start, { once: true });

    return () => {
      cancelled = true;
      host.removeEventListener('pointermove', start);
      unmount();
      canvas.remove();
    };
  }, []);

  return <div ref={layerRef} className="ripple-surface" aria-hidden />;
}
