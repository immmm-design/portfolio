import Section from './Section';

// A real sequence, so it is numbered and joined like a process flow.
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
      'Test assumptions with prototypes, evaluations, and expert feedback. On the NASA Psyche capstone, mentor review killed our hydraulic design; the vacuum-compatible spring system came out of that loop. On PerkPulse, adding schema-constrained JSON, confidence ratings, and fallback logic took controlled tests to 20/20 valid outputs.',
  },
  {
    title: 'Deliver',
    description:
      'Coordinate product, engineering, and manufacturing around clear decisions. At Addictive Desert Designs, a 50-model fitment database became the shared reference that cut design cycles by roughly 30%.',
  },
];

export default function ProductPhilosophy() {
  return (
    <Section id="philosophy" title="How I work" intro="Four stages, each grounded in a real project.">
      <ol className="flow">
        {steps.map((step, i) => (
          <li key={step.title} className="grid grid-cols-[1.75rem_1fr] gap-x-5">
            <span className="balloon">{i + 1}</span>
            <div className="measure">
              <h3 className="heading text-[1.5rem] leading-[1.75rem]">{step.title}</h3>
              <p className="muted mt-2">{step.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
