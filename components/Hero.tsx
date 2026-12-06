import Image from 'next/image';
import { siteConfig } from '@/data/config';
import { ArrowRightIcon, DownloadIcon, LinkedInIcon, PinIcon } from './icons';

// Names a recruiter recognizes: employers, customers supported, programs.
const workedWith = [
  'Toyota USA',
  'Mainspring Energy',
  'Rough Country',
  'Stantec',
  'NASA Psyche',
  'Columbia University',
];

const delay = (d: number) => ({ '--d': d }) as React.CSSProperties;

export default function Hero() {
  return (
    <section id="top" className="pb-14 pt-28 lg:pb-20 lg:pt-36">
      <div className="container-page">
        <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          <div>
            <p
              className="rise inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 text-sm font-medium"
              style={{ ...delay(0), background: 'var(--surface)', border: '1px solid var(--border)' }}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: '#3fb950' }} aria-hidden />
              Open to Technical PM roles from January 2027
            </p>

            <h1 className="display rise mt-6 text-[clamp(3rem,7.2vw,5.5rem)]" style={delay(1)}>
              Ivan Makarenko
            </h1>

            <p className="rise mt-6 max-w-[36rem] text-[clamp(1.15rem,1.7vw,1.35rem)] leading-[1.55]" style={delay(2)}>
              Technical product manager with a robotics engineering background.
            </p>
            <p className="muted rise mt-3 max-w-[36rem] text-[1.05rem]" style={delay(2)}>
              I turn customer needs and engineering constraints into manufacturable products, from
              factory floors in China to AI software.
            </p>

            <div className="rise mt-8 flex flex-wrap gap-3" style={delay(3)}>
              <a href="#experience" className="btn btn-primary">
                View my work
                <ArrowRightIcon width={17} height={17} />
              </a>
              <a href="/resume/Ivan_Makarenko_Resume.pdf" download className="btn btn-secondary">
                <DownloadIcon width={17} height={17} />
                Download resume
              </a>
            </div>

            <ul className="subtle rise mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm" style={delay(4)}>
              <li className="inline-flex items-center gap-1.5">
                <PinIcon width={16} height={16} />
                New York, NY. Open to relocation
              </li>
              <li>M.S. Columbia University, Dec 2026</li>
              <li>
                <a
                  href={siteConfig.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--text)]"
                >
                  <LinkedInIcon width={15} height={15} />
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>

          <figure
            className="card rise mx-auto w-full max-w-[420px] overflow-hidden"
            style={{ ...delay(2), boxShadow: 'var(--shadow)' }}
          >
            <div className="relative aspect-[1/1.02]">
              <Image
                src="/me-photo.jpg"
                alt="Ivan Makarenko"
                fill
                priority
                sizes="(min-width: 1024px) 420px, 90vw"
                className="object-cover object-[50%_30%]"
              />
            </div>
            <figcaption className="px-5 py-4">
              <div className="eyebrow">Most recently</div>
              <div className="mt-1 text-[1.05rem] font-semibold">Product Manager, SourceOne Ltd</div>
              <div className="muted text-sm">Hong Kong, evaluating factories across China</div>
            </figcaption>
          </figure>
        </div>

        <div className="mt-16 pt-8 lg:mt-20" style={{ borderTop: '1px solid var(--border)' }}>
          <p className="eyebrow text-center lg:text-left">Programs and teams I&apos;ve worked with</p>
          <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-9 gap-y-3 lg:justify-between">
            {workedWith.map((name) => (
              <li key={name} className="display text-[1.3rem] muted" style={{ letterSpacing: '-0.01em' }}>
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
