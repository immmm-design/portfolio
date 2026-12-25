'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { outlinePath, platePath, ramp, sketchPaths } from '@/lib/part';

const DEPTH = 7;

/** The bracket at any point between rough sketch (0) and finished part (3). */
export function Part({ t, className }: { t: number; className?: string }) {
  const id = useId();
  const { strokes, holes, looseness } = sketchPaths(t);
  const dimensions = ramp(t, 0.6, 0.95) * (1 - ramp(t, 1.25, 1.6));
  const stress = ramp(t, 1.4, 1.85) * (1 - ramp(t, 2.3, 2.65));
  const passed = ramp(t, 1.8, 2) * (1 - ramp(t, 2.25, 2.5));
  const finish = ramp(t, 2.3, 2.8);
  const depth = DEPTH * finish;
  const line = 1 - finish;

  return (
    <svg viewBox="-72 -62 144 118" className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}cold`} x1="0" y1="-46" x2="0" y2="39" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2dd4bf" />
          <stop offset="0.6" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#3b4fd8" />
        </linearGradient>
        <radialGradient id={`${id}hot`} cx="0" cy="-6" r="34" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ef4444" />
          <stop offset="0.3" stopColor="#f59e0b" />
          <stop offset="0.62" stopColor="#a3e635" stopOpacity="0.8" />
          <stop offset="1" stopColor="#2dd4bf" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}finish`} x1="-40" y1="-46" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#dcefff" />
          <stop offset="0.45" stopColor="#8cc8ff" />
          <stop offset="1" stopColor="#4a90cf" />
        </linearGradient>
      </defs>

      {finish > 0 && (
        <g opacity={finish}>
          {/* Stacked copies read as the plate's thickness. */}
          {Array.from({ length: DEPTH }, (_, i) => (
            <path
              key={i}
              d={platePath}
              fillRule="evenodd"
              fill={i ? '#2f6398' : '#1f4870'}
              transform={`translate(${(depth * (DEPTH - i)) / DEPTH / 1.6} ${(depth * (DEPTH - i)) / DEPTH})`}
            />
          ))}
          <path d={platePath} fillRule="evenodd" fill={`url(#${id}finish)`} stroke="#eef7ff" strokeWidth="0.9" />
        </g>
      )}

      {stress > 0 && (
        <g opacity={stress}>
          <path d={platePath} fillRule="evenodd" fill={`url(#${id}cold)`} />
          <path d={platePath} fillRule="evenodd" fill={`url(#${id}hot)`} />
        </g>
      )}

      {line > 0 && (
        <g fill="none" stroke="currentColor" strokeLinejoin="round" opacity={line}>
          <path d={strokes[0]} strokeWidth="1.6" />
          {looseness > 0.02 && (
            <>
              <path d={strokes[1]} strokeWidth="1.1" opacity={looseness * 0.6} />
              <path d={strokes[2]} strokeWidth="1" opacity={looseness * 0.4} />
            </>
          )}
          {holes.map((d, i) => (
            <path key={i} d={d} strokeWidth="1.3" />
          ))}
        </g>
      )}

      {dimensions > 0 && (
        <g className="part-dimensions" opacity={dimensions} fill="none" strokeWidth="0.9">
          <path d="M-44 24V53M44 24V53M-44 49H44M-39 46.5 -44 49 -39 51.5M39 46.5 44 49 39 51.5" />
          <path d="M8.5 -30.5 24 -46H38" />
          <text x="0" y="46">88</text>
          <text x="31" y="-49">⌀24</text>
        </g>
      )}

      {passed > 0 && (
        <g transform={`translate(50 -40) scale(${0.6 + 0.4 * passed})`} opacity={passed}>
          <circle r="10" fill="#22a565" />
          <path d="M-4.4 0.4 -1.2 3.6 4.6 -3" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {/* Keeps the silhouette crisp while the fill fades in over the sketch. */}
      {finish > 0 && finish < 1 && <path d={outlinePath} fill="none" stroke="#8cc8ff" opacity={1 - finish} />}
    </svg>
  );
}

interface ProcessLineProps {
  stages: string[];
  /** Stage under the pointer, or null to leave the part where it is. */
  requested: number | null;
  onStage: (stage: number) => void;
}

/** Rail above the stage cards. The part runs it once, then follows the reader. */
export default function ProcessLine({ stages, requested, onStage }: ProcessLineProps) {
  const last = stages.length - 1;
  const [t, setT] = useState(0);
  const railRef = useRef<HTMLDivElement>(null);
  const position = useRef(0);
  const target = useRef(0);
  const frame = useRef(0);
  const intro = useRef<number[]>([]);
  const stage = Math.round(t);

  useEffect(() => onStage(stage), [stage, onStage]);

  const glide = useRef(() => {});
  useEffect(() => {
    let before = 0;
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - before) / 1000 || 0.016);
      before = now;
      const gap = target.current - position.current;
      if (Math.abs(gap) < 0.002) {
        position.current = target.current;
        setT(target.current);
        frame.current = 0;
        return;
      }
      position.current += gap * (1 - Math.exp(-5.5 * dt));
      setT(position.current);
      frame.current = requestAnimationFrame(step);
    };
    glide.current = () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        position.current = target.current;
        setT(target.current);
        return;
      }
      if (frame.current) return;
      before = 0;
      frame.current = requestAnimationFrame(step);
    };
    return () => cancelAnimationFrame(frame.current);
  }, []);

  const stopIntro = () => {
    intro.current.forEach(window.clearTimeout);
    intro.current = [];
  };

  const goTo = useCallback((next: number) => {
    stopIntro();
    target.current = next;
    glide.current();
  }, []);

  // One pass down the line when it first comes into view.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const stops = calm ? [last] : Array.from({ length: last }, (_, i) => i + 1);
        stops.forEach((stop, i) => {
          intro.current.push(
            window.setTimeout(() => {
              target.current = stop;
              glide.current();
            }, calm ? 0 : 800 + i * 1500)
          );
        });
      },
      { threshold: 1, rootMargin: '0px 0px -12% 0px' }
    );
    observer.observe(rail);
    return () => {
      observer.disconnect();
      stopIntro();
    };
  }, [last]);

  useEffect(() => {
    if (requested !== null) goTo(requested);
  }, [requested, goTo]);

  return (
    <div ref={railRef} className="process-rail" style={{ '--t': t, '--stages': stages.length } as React.CSSProperties}>
      <span className="process-track" aria-hidden />
      <span className="process-done" aria-hidden />
      {stages.map((name, i) => (
        // Pressing a dot, or the line near it, goes to that stage. The slider covers keyboards.
        <button
          key={name}
          type="button"
          tabIndex={-1}
          className="process-stop"
          aria-label={`Show ${name}`}
          data-passed={t > i - 0.02 || undefined}
          style={{ '--i': i } as React.CSSProperties}
          onClick={() => goTo(i)}
        />
      ))}
      <div className="process-part">
        <Part t={t} className="h-full w-full" />
      </div>
      <input
        type="range"
        min={0}
        max={last}
        step={0.01}
        value={t}
        aria-label="Move the part through the four stages"
        aria-valuetext={stages[stage]}
        onChange={(event) => {
          // Dragging tracks the pointer exactly; glide only settles it.
          stopIntro();
          cancelAnimationFrame(frame.current);
          frame.current = 0;
          position.current = target.current = Number(event.target.value);
          setT(position.current);
        }}
        onKeyDown={(event) => {
          const move = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
          if (!move) return;
          event.preventDefault();
          goTo(Math.min(last, Math.max(0, Math.round(target.current) + move)));
        }}
        onPointerUp={() => goTo(Math.round(position.current))}
      />
    </div>
  );
}
