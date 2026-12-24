'use client';

import { useEffect, useRef, useState } from 'react';
import { weldable } from '@/lib/strokeFont';
import type { WeldCell as WeldCellScene, WeldStatus } from '@/lib/three/weldCell';
import Section from './Section';

const MAX_LENGTH = 16;

export default function WeldCell() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cellRef = useRef<WeldCellScene | null>(null);
  const [ready, setReady] = useState<'loading' | 'on' | 'off'>('loading');
  const [status, setStatus] = useState<WeldStatus>('idle');
  const [text, setText] = useState('');
  const [welded, setWelded] = useState('Hello');
  const [touchDrawing, setTouchDrawing] = useState(false);

  // Build the scene only when the visitor is about to reach it.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    const near = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        try {
          const { mountWeldCell } = await import('@/lib/three/weldCell');
          if (cancelled) return;
          cellRef.current = mountWeldCell({ canvas, onReady: () => setReady('on'), onStatus: setStatus });
        } catch {
          if (!cancelled) setReady('off');
        }
      },
      { rootMargin: '700px 0px' }
    );
    near.observe(canvas);
    return () => {
      cancelled = true;
      near.disconnect();
      cellRef.current?.dispose();
      cellRef.current = null;
    };
  }, []);

  const cleaned = weldable(text);
  const unsupported = text.trim().length > 0 && cleaned.length === 0;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!cleaned) return;
    setWelded(cleaned);
    cellRef.current?.weld(cleaned);
  };

  // Nothing useful to show without WebGL, so only the link target remains.
  if (ready === 'off') return <div id="weld-cell" className="scroll-mt-24" />;

  return (
    <Section
      id="weld-cell"
      title="Your turn at the controls"
      description="At Addictive Desert Designs I helped set up two robotic welding cells that now run in production. Type a name, and this one will weld it."
    >
      <div className="card overflow-hidden">
        <div className="weld-stage" data-ready={ready === 'on' || undefined}>
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="A robot arm welding text onto a steel plate"
            className="block h-full w-full"
          />
          <p className="weld-tip">
            <span className="hidden sm:inline">Or draw on the plate with your mouse</span>
          </p>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
          <label htmlFor="weld-text" className="sr-only">
            Name or company to weld
          </label>
          <input
            id="weld-text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={MAX_LENGTH}
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
            placeholder="Your name or company"
            aria-describedby="weld-note"
            className="field sm:max-w-xs"
          />
          <button type="submit" className="btn btn-primary" disabled={!cleaned}>
            Weld it
          </button>
          <div className="flex gap-3 sm:contents">
            <button type="button" className="btn btn-secondary flex-1 sm:flex-none" onClick={() => cellRef.current?.clear()}>
              New plate
            </button>
            <button
              type="button"
              className="btn btn-secondary touch-only flex-1 sm:flex-none"
              aria-pressed={touchDrawing}
              onClick={() => {
                const next = !touchDrawing;
                setTouchDrawing(next);
                cellRef.current?.setTouchDrawing(next);
              }}
            >
              {touchDrawing ? 'Stop drawing' : 'Draw by finger'}
            </button>
          </div>
          <p id="weld-note" className="subtle text-sm sm:ml-auto" aria-live="polite">
            {unsupported
              ? 'This torch only knows Latin letters and numbers.'
              : status === 'welding'
                ? 'Arc on'
                : status === 'done'
                  ? 'Done. Let it cool.'
                  : 'Up to 16 characters'}
          </p>
          <span className="sr-only" aria-live="polite">
            {status === 'done' ? `Finished welding ${welded}` : ''}
          </span>
        </form>
      </div>
    </Section>
  );
}
