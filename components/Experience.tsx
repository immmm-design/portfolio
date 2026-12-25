'use client';

import { useState } from 'react';
import { experiences } from '@/data/experience';
import RichText from './RichText';
import Section from './Section';
import { ChevronDownIcon } from './icons';

const marks: Record<string, string> = {
  sourceone: 'S1',
  freelance: 'IC',
  stantec: 'St',
  'addictive-desert': 'AD',
};

function formatDate(dateStr: string): string {
  if (dateStr === 'Present') return 'Present';
  const [year, month] = dateStr.split('-');
  return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

export default function Experience() {
  const [open, setOpen] = useState<Record<string, boolean>>({});

  return (
    <Section
      id="experience"
      title="Experience"
      description="Factory evaluation, consulting, automation, and new product development."
    >
      <ol className="space-y-4">
        {experiences.map((exp, index) => {
          const isOpen = !!open[exp.id];
          const panelId = `exp-${exp.id}-details`;
          const toggle = () => setOpen((s) => ({ ...s, [exp.id]: !isOpen }));
          return (
            <li
              key={exp.id}
              className="card card-lift cursor-pointer p-5 sm:p-7"
              onClick={(event) => {
                // The button handles itself, and selecting text should not toggle the card.
                if ((event.target as Element).closest('a, button') || window.getSelection()?.toString()) return;
                toggle();
              }}
            >
              <div className="flex gap-4 sm:gap-5">
                <span
                  aria-hidden
                  className="display hidden h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl text-lg sm:inline-flex"
                  style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}
                >
                  {marks[exp.id] ?? exp.company.slice(0, 2)}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="text-[1.2rem] font-semibold tracking-tight">{exp.role}</h3>
                    <span className="subtle text-sm">
                      {formatDate(exp.startDate)} – {formatDate(exp.endDate)}
                    </span>
                  </div>
                  <p className="mt-0.5 font-medium">
                    {exp.company}
                    <span className="subtle font-normal">, {exp.location}</span>
                    {index === 0 && <span className="chip chip-accent ml-2.5 align-middle">Most recent</span>}
                  </p>
                  {exp.arrangement && <p className="subtle mt-0.5 text-sm">{exp.arrangement}</p>}

                  <p className="mt-3 max-w-[64ch]">{exp.summary}</p>

                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {exp.highlights.map((h) => (
                      <span key={h} className="chip">
                        {h}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={toggle}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="accent-text mt-3 inline-flex min-h-9 items-center gap-1 text-sm font-semibold"
                  >
                    {isOpen ? 'Hide details' : 'Show details'}
                    <ChevronDownIcon
                      width={16}
                      height={16}
                      className="transition-transform duration-200"
                      style={{ transform: isOpen ? 'rotate(180deg)' : undefined }}
                    />
                  </button>

                  <div id={panelId} className="reveal-panel" data-open={isOpen || undefined}>
                    <div>
                      <ul className="bullets muted max-w-[70ch] space-y-2.5 pt-3">
                        {exp.bullets.map((b, i) => (
                          <li key={i}>
                            <RichText text={b} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
