'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { parserExamples, type ParserExample } from '@/data/parserExamples';
import { ArrowUpRightIcon } from './icons';

interface Piece {
  text: string;
  field?: string;
}

/** Split the text so each quoted phrase becomes its own element. */
function splitText(example: ParserExample): Piece[] {
  const spans = example.fields
    .filter((f) => f.source)
    .map((f) => ({ field: f.key, start: example.text.indexOf(f.source!), end: example.text.indexOf(f.source!) + f.source!.length }))
    .sort((a, b) => a.start - b.start);
  const pieces: Piece[] = [];
  let cursor = 0;
  for (const span of spans) {
    if (span.start > cursor) pieces.push({ text: example.text.slice(cursor, span.start) });
    pieces.push({ text: example.text.slice(span.start, span.end), field: span.field });
    cursor = span.end;
  }
  pieces.push({ text: example.text.slice(cursor) });
  return pieces;
}

const STEP_MS = 330;
const FLIGHT_MS = 460;

export default function ParserDemo({ liveUrl }: { liveUrl: string }) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<'ready' | 'parsing' | 'done'>('ready');
  const [filled, setFilled] = useState<string[]>([]);
  const [view, setView] = useState<'fields' | 'json'>('fields');
  const rootRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const example = parserExamples[index];
  const pieces = useMemo(() => splitText(example), [example]);
  const missing = example.fields.filter((f) => f.value === null);

  const stop = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    rootRef.current?.querySelectorAll('.parser-flight').forEach((node) => node.remove());
  };
  useEffect(() => stop, []);

  const choose = (next: number) => {
    stop();
    setIndex(next);
    setPhase('ready');
    setFilled([]);
    setView('fields');
  };

  /** Send a copy of the phrase from the text to its field. */
  const fly = (key: string) => {
    const root = rootRef.current;
    const from = root?.querySelector<HTMLElement>(`[data-source="${key}"]`);
    const to = root?.querySelector<HTMLElement>(`[data-value="${key}"]`);
    if (!root || !from || !to) return;
    const start = from.getClientRects()[0];
    const end = to.getBoundingClientRect();
    const frame = root.getBoundingClientRect();
    const chip = document.createElement('span');
    chip.className = 'parser-flight';
    chip.textContent = from.textContent;
    chip.style.left = `${start.left - frame.left + root.scrollLeft}px`;
    chip.style.top = `${start.top - frame.top + root.scrollTop}px`;
    root.append(chip);
    const dx = end.left - start.left;
    const dy = end.top + end.height / 2 - start.top - start.height / 2;
    chip
      .animate(
        [
          { transform: 'translate(0, 0) scale(1)', opacity: 1 },
          { transform: `translate(${dx * 0.55}px, ${dy * 0.5 - 26}px) scale(1.04)`, opacity: 1, offset: 0.5 },
          { transform: `translate(${dx}px, ${dy}px) scale(0.94)`, opacity: 0 },
        ],
        { duration: FLIGHT_MS, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' }
      )
      .finished.catch(() => {})
      .finally(() => chip.remove());
  };

  const parse = () => {
    stop();
    setFilled([]);
    setView('fields');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Stacked layout: bring the fields up beside the text they come from.
    const root = rootRef.current;
    const text = root?.querySelector<HTMLElement>('.parser-text');
    if (root && text && root.scrollHeight > root.clientHeight) {
      root.scrollTo({ top: text.offsetTop - 14, behavior: calm ? 'auto' : 'smooth' });
    }
    if (calm) {
      setFilled(example.fields.map((f) => f.key));
      setPhase('done');
      return;
    }
    setPhase('parsing');
    const after = (ms: number, run: () => void) => timers.current.push(window.setTimeout(run, ms));
    const quoted = example.fields.filter((f) => f.source);
    quoted.forEach((field, i) => {
      after(450 + i * STEP_MS, () => fly(field.key));
      after(450 + i * STEP_MS + FLIGHT_MS - 60, () => setFilled((current) => [...current, field.key]));
    });
    after(450 + quoted.length * STEP_MS + FLIGHT_MS + 120, () => {
      setFilled(example.fields.map((f) => f.key));
      setPhase('done');
    });
  };

  const json = JSON.stringify(
    { ...Object.fromEntries(example.fields.map((f) => [f.key, f.value])), confidence: example.confidence },
    null,
    2
  );

  return (
    <div ref={rootRef} className="parser" data-phase={phase}>
      <div className="parser-input p-5 sm:p-6">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Example benefit text">
          {parserExamples.map((item, i) => (
            <button key={item.id} type="button" className="chip chip-btn" aria-pressed={i === index} onClick={() => choose(i)}>
              {item.name}
            </button>
          ))}
        </div>

        <p className="parser-text mt-5" key={example.id}>
          {pieces.map((piece, i) =>
            piece.field ? (
              <mark key={i} data-source={piece.field} data-used={filled.includes(piece.field) || undefined}>
                {piece.text}
              </mark>
            ) : (
              <span key={i}>{piece.text}</span>
            )
          )}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3 sm:mt-6">
          <button type="button" className="btn btn-primary" onClick={parse} disabled={phase === 'parsing'}>
            {phase === 'done' ? 'Parse again' : 'Parse it'}
          </button>
          <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1 text-sm font-medium">
            Open the live prototype
            <ArrowUpRightIcon width={15} height={15} />
          </a>
        </div>
      </div>

      <div className="parser-output p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="font-semibold">Structured output</p>
          <div className="segmented" role="group" aria-label="Output format">
            {(['fields', 'json'] as const).map((option) => (
              <button key={option} type="button" aria-pressed={view === option} onClick={() => setView(option)}>
                {option === 'fields' ? 'Fields' : 'JSON'}
              </button>
            ))}
          </div>
        </div>

        {view === 'fields' ? (
          <dl className="mt-4">
            {example.fields.map((field) => {
              const isFilled = filled.includes(field.key);
              return (
                <div key={field.key} className="parser-row" data-filled={isFilled || undefined}>
                  <dt className="muted text-sm">{field.label}</dt>
                  <dd data-value={field.key} data-missing={(isFilled && field.value === null) || undefined}>
                    {isFilled ? (field.value ?? 'Not stated') : <span className="parser-blank" aria-label="Waiting" />}
                  </dd>
                </div>
              );
            })}
          </dl>
        ) : (
          <pre className="parser-json mt-4">{phase === 'done' ? json : '// Parse the text to see the JSON'}</pre>
        )}

        <div className="parser-verdict" data-show={phase === 'done' || undefined} aria-live="polite">
          {phase === 'done' && (
            <>
              <span className="chip chip-accent">{example.confidence === 'high' ? 'High' : 'Medium'} confidence</span>
              <span className="muted text-sm">
                {missing.length} {missing.length === 1 ? 'field was' : 'fields were'} not in the text, so{' '}
                {missing.length === 1 ? 'it stays' : 'they stay'} empty and flagged for human review.
              </span>
            </>
          )}
        </div>
      </div>

      <p className="parser-note subtle px-5 py-4 text-xs sm:px-6">
        A scripted walkthrough using the example texts from PerkPulse, showing 7 of its 13 fields. The app itself uses
        GPT-4o-mini.
      </p>
    </div>
  );
}
