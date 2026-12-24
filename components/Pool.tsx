'use client';

import { useEffect, useRef, useState } from 'react';

/** A swim lane that ripples under the cursor. Decorative; the text beside it carries the facts. */
export default function Pool({ className = '' }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let dispose = () => {};
    // A fresh canvas per mount: a disposed WebGL context cannot be reused.
    const canvas = document.createElement('canvas');
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        try {
          const { mountPool } = await import('@/lib/pool');
          if (cancelled) return;
          host.append(canvas);
          dispose = mountPool(canvas).dispose;
          setReady(true);
        } catch {
          canvas.remove();
        }
      },
      { rootMargin: '300px' }
    );
    observer.observe(host);
    return () => {
      cancelled = true;
      observer.disconnect();
      dispose();
      canvas.remove();
    };
  }, []);

  return <div ref={hostRef} className={`pool ${className}`} data-ready={ready || undefined} aria-hidden />;
}
