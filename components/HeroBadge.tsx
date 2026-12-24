'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';

/**
 * Photo card styled as an ID badge. It is complete on its own; once the page
 * is idle a WebGL robot arm loads, picks it up, and lets visitors drag it.
 */
export default function HeroBadge() {
  const frameRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const badge = badgeRef.current;
    const canvas = canvasRef.current;
    if (!frame || !badge || !canvas) return;

    let cancelled = false;
    let unmount: (() => void) | undefined;

    const load = async () => {
      try {
        const { mountHeroArm } = await import('@/lib/three/heroArm');
        if (cancelled) return;
        unmount = mountHeroArm({
          frame,
          badge,
          canvas,
          onReady: () => {
            const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            frame.dataset.arm = calm ? 'held' : 'on';
          },
          onHeld: () => {
            frame.dataset.arm = 'held';
          },
          onDragged: () => {
            frame.dataset.dragged = 'true';
          },
        });
      } catch {
        // No WebGL: the badge stands on its own, centred.
        if (!cancelled) frame.dataset.arm = 'off';
      }
    };

    // The 3D waits for the page to load and the entrance animation to finish.
    let idle = 0;
    let settle = 0;
    const hasIdle = 'requestIdleCallback' in window;
    const queue = () => {
      settle = window.setTimeout(() => {
        if (hasIdle) idle = window.requestIdleCallback(load, { timeout: 1500 });
        else void load();
      }, 900);
    };
    if (document.readyState === 'complete') queue();
    else window.addEventListener('load', queue, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener('load', queue);
      window.clearTimeout(settle);
      if (hasIdle) window.cancelIdleCallback(idle);
      unmount?.();
    };
  }, []);

  return (
    <div ref={frameRef} className="badge-frame rise" style={{ '--d': 2 } as React.CSSProperties}>
      <figure ref={badgeRef} className="badge card">
        <span className="badge-tab" aria-hidden />
        <div className="relative aspect-[1/1.02] overflow-hidden rounded-t-[15px]">
          <Image
            src="/me-photo.jpg"
            alt="Ivan Makarenko"
            fill
            priority
            draggable={false}
            sizes="(min-width: 1024px) 320px, 62vw"
            className="pointer-events-none object-cover object-[50%_30%]"
          />
        </div>
        <figcaption className="px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="eyebrow">Most recently</div>
          <div className="mt-1 font-semibold leading-snug sm:text-[1.05rem]">Product Manager, SourceOne Ltd</div>
          <div className="muted mt-0.5 text-balance text-sm leading-snug">Hong Kong, evaluating factories across China</div>
        </figcaption>
      </figure>
      <canvas ref={canvasRef} className="badge-canvas" aria-hidden />
      <p className="badge-hint" aria-hidden>
        Go ahead, drag the badge
      </p>
    </div>
  );
}
