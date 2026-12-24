'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { RoverDrive as RoverScene } from '@/lib/three/rover';

// What each survey marker unlocks. Every line is something Ivan did on the project.
const findings = [
  {
    title: 'Four wheels, four speeds',
    text: 'Each wheel has its own speed and direction. Run the sides against each other and the rover turns in place, no reversing needed.',
  },
  {
    title: 'The whole electrical subsystem',
    text: 'I owned it end to end, from power distribution to motor control.',
  },
  {
    title: 'Springs instead of hydraulics',
    text: 'NASA Psyche mentors raised a risk with our hydraulics, so we replaced them with vacuum-compatible springs.',
  },
  {
    title: 'A team of four',
    text: 'I proposed the rover concept and led the team from system requirements through a tested prototype.',
  },
];

const KEYS: Record<string, 'up' | 'down' | 'left' | 'right'> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
};

const pad = [
  { key: 'up', label: 'Drive forward', area: '1 / 2', path: 'M6 15l6-6 6 6' },
  { key: 'left', label: 'Turn left', area: '2 / 1', path: 'M15 6l-6 6 6 6' },
  { key: 'down', label: 'Drive backward', area: '2 / 2', path: 'M6 9l6 6 6-6' },
  { key: 'right', label: 'Turn right', area: '2 / 3', path: 'M9 6l6 6-6 6' },
] as const;

export default function RoverDrive({ onCaseStudy }: { onCaseStudy: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<RoverScene | null>(null);
  const held = useRef(new Set<string>());
  const compassRef = useRef<HTMLDivElement>(null);
  const wheelsRef = useRef<SVGSVGElement>(null);
  const [state, setState] = useState<'loading' | 'on' | 'off'>('loading');
  const [found, setFound] = useState<number[]>([]);
  const [moved, setMoved] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const steer = useCallback(() => {
    const keys = held.current;
    const axis = (plus: string, minus: string) => (keys.has(plus) ? 1 : 0) - (keys.has(minus) ? 1 : 0);
    sceneRef.current?.setInput(axis('up', 'down'), axis('right', 'left'));
  }, []);

  const press = useCallback(
    (key: string) => {
      held.current.add(key);
      setMoved(true);
      steer();
    },
    [steer],
  );
  const release = useCallback(
    (key: string) => {
      held.current.delete(key);
      steer();
    },
    [steer],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    const keys = held.current;
    (async () => {
      try {
        const { mountRover } = await import('@/lib/three/rover');
        if (cancelled) return;
        sceneRef.current = mountRover({
          canvas,
          markers: findings.length,
          onReady: () => setState('on'),
          onMarker: (index) => setFound((current) => (current.includes(index) ? current : [...current, index])),
          // Written straight to the DOM: this runs every frame.
          onTelemetry: ({ left, right, bearing }) => {
            wheelsRef.current?.style.setProperty('--left', left.toFixed(3));
            wheelsRef.current?.style.setProperty('--right', right.toFixed(3));
            const compass = compassRef.current;
            if (!compass) return;
            compass.style.opacity = bearing === null ? '0' : '1';
            if (bearing !== null) compass.style.setProperty('--bearing', `${bearing.toFixed(3)}rad`);
          },
        });
      } catch {
        if (!cancelled) setState('off');
      }
    })();
    // Take focus so the arrow keys and space bar drive straight away.
    canvas.focus({ preventScroll: true });
    return () => {
      cancelled = true;
      keys.clear();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const onButton = (event.target as HTMLElement).closest('button, a');
      if (event.key === ' ' && !onButton) {
        event.preventDefault();
        if (!event.repeat) sceneRef.current?.hop();
        setMoved(true);
        return;
      }
      const key = KEYS[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (!key || event.metaKey || event.ctrlKey || event.altKey) return;
      event.preventDefault();
      if (!event.repeat) press(key);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const key = KEYS[event.key.length === 1 ? event.key.toLowerCase() : event.key];
      if (key) release(key);
    };
    const onBlur = () => {
      held.current.clear();
      steer();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [press, release, steer]);

  const latest = found.length ? findings[found.length - 1] : null;
  const complete = found.length === findings.length;

  return (
    <div className="rover-stage" data-ready={state === 'on' || undefined}>
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="application"
        aria-label="Rover simulation. Arrow keys drive and turn, space bar hops."
        className="absolute inset-0 h-full w-full outline-none"
      />

      {state === 'off' && (
        <p className="absolute inset-0 grid place-items-center p-8 text-center text-[#b6bec9]">
          This demo needs WebGL, which is unavailable in this browser. The case study covers the project.
        </p>
      )}

      {state === 'on' && (
        <>
          <div className="hud left-4 top-4 flex items-center gap-3">
            <span className="flex gap-1.5" aria-hidden>
              {findings.map((_, i) => (
                <span key={i} className="marker-dot" data-found={i < found.length || undefined} />
              ))}
            </span>
            <span className="text-sm">
              {found.length} of {findings.length} markers
            </span>
          </div>

          <div ref={compassRef} className="compass" aria-hidden>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
              <path d="M12 2.5 18.5 20 12 16 5.5 20z" />
            </svg>
          </div>

          <div className="hud wheels" aria-hidden>
            <svg ref={wheelsRef} viewBox="0 0 64 74" width="64" height="74">
              <rect x="20" y="14" width="24" height="46" rx="5" fill="none" stroke="#5b6573" strokeWidth="1.5" />
              {['--left', '--right'].map((speed, side) => (
                <g key={speed} style={{ '--v': `var(${speed}, 0)` } as React.CSSProperties}>
                  {[9, 45].map((y) => (
                    <g key={y}>
                      <rect x={side ? 49 : 5} y={y} width="10" height="20" rx="3" fill="#2b313a" />
                      <rect className="wheel-speed" x={side ? 49 : 5} y={y} width="10" height="20" rx="3" />
                    </g>
                  ))}
                </g>
              ))}
            </svg>
            <span className="text-[0.7rem] leading-tight">
              Wheel
              <br />
              speed
            </span>
          </div>

          {/* Findings appear here, and are announced to screen readers. */}
          <div className="rover-card-slot" aria-live="polite">
            {!moved && (
              <div className="rover-card">
                <p className="font-medium">Find the four survey markers</p>
                <p className="mt-1 text-sm text-[#b6bec9]">
                  <span className="mouse-only">
                    <kbd>↑</kbd> <kbd>↓</kbd> drive, <kbd>←</kbd> <kbd>→</kbd> turn, <kbd>space</kbd> hop
                  </span>
                  <span className="touch-only">Use the pad to drive. The arrow points to the nearest marker.</span>
                </p>
              </div>
            )}
            {moved && latest && !dismissed && (
              <div key={found.length} className="rover-card">
                <p className="text-sm text-[#7ee2a0]">
                  {complete ? 'Survey complete' : `Marker ${found.length} found`}
                </p>
                <p className="mt-0.5 font-medium">{latest.title}</p>
                <p className="mt-1 text-sm text-[#c4cbd4]">{latest.text}</p>
                {complete && (
                  <div className="mt-3 flex gap-2">
                    <button type="button" className="btn btn-primary min-h-9 px-3.5 text-sm" onClick={onCaseStudy}>
                      Read the case study
                    </button>
                    <button type="button" className="hud-btn" onClick={() => setDismissed(true)}>
                      Keep driving
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="drive-pad touch-only">
            {pad.map(({ key, label, area, path }) => (
              <button
                key={key}
                type="button"
                aria-label={label}
                style={{ gridArea: area }}
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  press(key);
                }}
                onPointerUp={() => release(key)}
                onPointerCancel={() => release(key)}
                onContextMenu={(event) => event.preventDefault()}
              >
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={path} />
                </svg>
              </button>
            ))}
            <button
              type="button"
              className="text-sm font-semibold"
              style={{ gridArea: '1 / 3' }}
              onClick={() => {
                setMoved(true);
                sceneRef.current?.hop();
              }}
            >
              Hop
            </button>
          </div>
        </>
      )}
    </div>
  );
}
