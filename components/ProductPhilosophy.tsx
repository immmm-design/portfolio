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
      'Translate needs into requirements, constraints, and success metrics. FoldRide Pro went from rider feedback to product requirements, 6 drawing revisions, and production-intent STEP files.',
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

export default function ProductPhilosophy() {
  return (
    <Section id="approach" title="How I work" description="Four stages, each grounded in a real project.">
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, i) => (
          <li key={step.title} className="card p-6">
            <span className="display accent-text text-[1.75rem] leading-none">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="mt-4 text-[1.1rem] font-semibold">{step.title}</h3>
            <p className="muted mt-2 text-[0.95rem]">{step.description}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
