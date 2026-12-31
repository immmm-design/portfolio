import Section from './Section';

// What the work looked like on the ground, in numbers from the resume.
const facts = [
  { figure: '10', text: 'automated factories walked across China, finding out who could actually build what our customers needed' },
  { figure: '2', text: 'robotic welding cells I helped set up, now running in production' },
  { figure: '20+', text: 'retainer clients in my consulting practice, with me as their main contact' },
];

export default function About() {
  return (
    <Section id="about" title="About">
      <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
        <div>
          <p className="text-pretty text-[clamp(1.35rem,2.3vw,1.75rem)] font-medium leading-[1.4] tracking-tight">
            I like taking a messy problem, turning it into clear requirements, and staying close to
            the people building it until it works.
          </p>
          <div className="muted mt-6 max-w-[62ch] space-y-4 text-[1.05rem] leading-[1.7]">
            <p>
              I&apos;m a robotics engineer who moved into product, because the hardest questions I kept
              running into were rarely technical. They were about what to build, for whom, and under
              which constraints.
            </p>
            <p>
              For a NASA Psyche student project, I came up with the rover concept and led the team that
              prototyped and tested it. I also invented FoldRide Pro, a patent-pending foldable electric
              skateboard. With Claude Code I built PerkPulse, an app that helps people use their credit
              card perks before they expire, and the AI tools I use myself.
            </p>
            <p>
              Off the clock, I&apos;m a three-time national junior swimming champion from Ukraine. I&apos;ve
              studied and worked in three countries, and I speak English, Russian, and Ukrainian.
            </p>
          </div>
        </div>

        <dl className="card self-start px-6 py-2 sm:px-7">
          {facts.map(({ figure, text }, i) => (
            <div
              key={figure}
              className="grid grid-cols-[4.6rem_1fr] items-center gap-4 py-6"
              style={i ? { borderTop: '1px solid var(--border)' } : undefined}
            >
              <dt className="display accent-text text-[2.6rem]">{figure}</dt>
              <dd className="text-pretty text-[0.98rem] leading-[1.55]">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
