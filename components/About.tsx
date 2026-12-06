import Section from './Section';

export default function About() {
  return (
    <Section id="about" title="About">
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-12">
        <div className="max-w-[62ch] space-y-5 text-[1.1rem] leading-[1.7]">
          <p>
            I&apos;m a robotics engineer who moved into product because the hardest problems I kept
            running into were not technical. They were about deciding what to build, for whom, and
            under which constraints.
          </p>
          <p className="muted">
            My edge is fluency across the whole chain: customer requirements, engineering
            trade-offs, and manufacturing reality. I&apos;ve worked each of those firsthand, from
            factory evaluations in China to delivering software for clients to filing a patent
            application for a product of my own.
          </p>
        </div>

        <div className="space-y-4">
          <div className="card p-6" style={{ borderColor: 'color-mix(in srgb, var(--accent) 45%, var(--border))' }}>
            <p className="eyebrow accent-text">What I&apos;m looking for</p>
            <p className="mt-2 text-[1.05rem] font-medium">
              Product roles in robotics, hardware, manufacturing, and AI, with technical product
              management as my main focus.
            </p>
            <p className="muted mt-2 text-[0.95rem]">
              Also open to program management and other roles where engineering depth and customer
              focus both matter. Starting January 2027 after my M.S. at Columbia. Based in New York
              and open to relocation.
            </p>
          </div>
          <div className="card p-6">
            <p className="eyebrow">Off the clock</p>
            <p className="muted mt-2 text-[0.95rem]">
              Ukrainian, three-time national junior swimming champion and former swim captain at Lake
              Forest Academy. Educated and employed across three countries, fluent in English, Russian,
              and Ukrainian.
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
