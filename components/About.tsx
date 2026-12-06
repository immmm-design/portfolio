import Image from 'next/image';
import Section from './Section';

export default function About() {
  return (
    <Section id="about" title="About">
      <div className="grid gap-6 sm:grid-cols-[184px_1fr] sm:gap-8">
        <div className="self-start p-1.5" style={{ border: '1px solid var(--line)' }}>
          <Image
            src="/me-photo.jpg"
            alt="Ivan Makarenko"
            width={172}
            height={200}
            className="h-auto w-full object-cover"
          />
        </div>
        <div className="measure space-y-4 text-[1.1rem]">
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
          <p className="muted">
            I&apos;m looking for{' '}
            <strong className="font-semibold" style={{ color: 'var(--ink)' }}>
              Technical Product Manager roles in robotics, hardware, manufacturing, and AI-enabled
              products
            </strong>
            , starting January 2027 after I finish my M.S. at Columbia.
          </p>
          <p className="muted text-base">
            Off the clock: Ukrainian, three-time national junior swimming champion and former swim
            captain at Lake Forest Academy, educated and employed across three countries.
          </p>
        </div>
      </div>
    </Section>
  );
}
