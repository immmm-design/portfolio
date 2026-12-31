'use client';

import { useState } from 'react';
import ProcessLine, { Part } from './ProcessLine';
import Section from './Section';

// A real sequence, so the stages are numbered.
const steps = [
  {
    title: 'Understand',
    description:
      'Clarify the customer, operational, and technical problem before proposing anything. At SourceOne, that meant turning ambiguous U.S. customer requirements into concrete questions for factory engineers in China.',
  },
  {
    title: 'Define',
    description:
      'Translate needs into requirements people can meet. When U.S. customers asked a laser manufacturer for a sheet with over 200 requirements, we worked out a version with 50 that the factory could keep up with.',
  },
  {
    title: 'Validate',
    description:
      'Test assumptions with prototypes, evaluations, and expert feedback. NASA Psyche mentor review killed our hydraulic design, and the vacuum-compatible springs came out of that loop.',
  },
  {
    title: 'Deliver',
    description:
      'Coordinate product, engineering, and manufacturing around clear decisions. At Addictive Desert Designs, a 50-model fitment database became the shared reference that cut design cycles by roughly 30%.',
  },
];

const stages = steps.map((step) => step.title);

export default function ProductPhilosophy() {
  const [hovered, setHovered] = useState<number | null>(null);
  const [active, setActive] = useState(0);

  return (
    <Section
      id="approach"
      title="How I work"
      description="Four stages, each grounded in a real project. Follow one part from first sketch to finished component."
    >
      <div className="-mt-6 hidden lg:block">
        <ProcessLine stages={stages} requested={hovered} onStage={setActive} />
      </div>
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, i) => (
          <li
            key={step.title}
            className="card process-card p-6"
            data-active={i === active || undefined}
            onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(i)}
            onPointerLeave={() => setHovered(null)}
          >
            <div className="flex items-start justify-between">
              <span className="process-number display text-[1.75rem] leading-none">{String(i + 1).padStart(2, '0')}</span>
              <Part t={i} className="-mr-2 -mt-2 h-24 w-[7.4rem] lg:hidden" />
            </div>
            <h3 className="mt-4 text-[1.1rem] font-semibold">{step.title}</h3>
            <p className="muted mt-2 text-[0.95rem]">{step.description}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
