import Image from 'next/image';
import { siteConfig } from '@/data/config';
import { ArrowRightIcon, DownloadIcon, LinkedInIcon, PinIcon } from './icons';

// Names a recruiter recognizes: employers, customers supported, programs.
const workedWith = [
  'Toyota USA',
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
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-20">
          <div>
            <h1 className="display rise text-[clamp(3rem,7.2vw,5.5rem)]" style={delay(0)}>
              Ivan Makarenko
            </h1>

            <p className="rise mt-6 max-w-[36rem] text-[clamp(1.15rem,1.7vw,1.35rem)] leading-[1.55]" style={delay(1)}>
              Product manager with a robotics engineering degree, working across hardware and software.
            </p>
            <p className="muted rise mt-3 max-w-[36rem] text-[1.05rem]" style={delay(2)}>
              I find out what customers need, turn it into clear requirements, and stay close to the people
              building it. I compared 10 factories across China for U.S. customers, led 10+ software and
              analytics products for clients, and build my own apps with Claude Code.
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
                New York, NY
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

          <figure className="card rise mx-auto w-full max-w-[250px] lg:max-w-[300px] overflow-hidden" style={{ ...delay(2), boxShadow: 'var(--shadow)' }}>
            <div className="relative aspect-[1/1.05]">
              <Image
                src="/ivan-makarenko.jpg"
                alt="Ivan Makarenko"
                fill
                priority
                sizes="(min-width: 1024px) 300px, 250px"
                className="object-cover object-[50%_30%]"
              />
            </div>
            <figcaption className="px-4 py-3.5">
              <div className="eyebrow">Most recently</div>
              <div className="mt-1 font-semibold leading-snug">Product Manager, SourceOne Ltd</div>
              <div className="muted mt-0.5 text-balance text-sm leading-snug">Hong Kong, evaluating factories across China</div>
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
