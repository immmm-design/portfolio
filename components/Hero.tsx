import Image from 'next/image';
import { siteConfig } from '@/data/config';
import { projects } from '@/data/projects';
import RippleSurface from './RippleSurface';
import { ArrowRightIcon, ArrowUpRightIcon, DownloadIcon, LinkedInIcon, PinIcon } from './icons';

// Names a recruiter recognizes: employers, customers supported, programs.
const workedWith = [
  'Toyota USA',
  'Mainspring Energy',
  'Rough Country',
  'Stantec',
  'NASA Psyche',
  'Columbia University',
];

// Straight to the work, for anyone who will not scroll that far.
const featured = [
  { id: 'perkpulse', note: 'Open the live app' },
  { id: 'nasa-psyche', note: 'See the NASA page' },
].map(({ id, note }) => ({ note, project: projects.find((p) => p.id === id)! }));

const delay = (d: number) => ({ '--d': d }) as React.CSSProperties;

export default function Hero() {
  return (
    <section id="top" className="relative pb-14 pt-28 lg:pb-20 lg:pt-36">
      <RippleSurface />
      <div className="container-page relative">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-20">
          <div>
            <h1 className="display rise text-[clamp(3rem,7.2vw,5.5rem)]" style={delay(0)}>
              Ivan Makarenko
            </h1>

            <p className="rise mt-6 max-w-[36rem] text-[clamp(1.15rem,1.7vw,1.35rem)] leading-[1.55]" style={delay(1)}>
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
              <a href="#drive-the-rover" className="link self-center text-[0.95rem] font-medium sm:ml-2">
                Drive the rover
              </a>
            </div>

            <ul className="rise mt-8 grid max-w-[40rem] gap-3 sm:grid-cols-2" style={delay(4)}>
              {featured.map(({ project, note }) => (
                <li key={project.id}>
                  <a href={project.link} target="_blank" rel="noopener noreferrer" className="card card-lift flex items-center gap-3 p-2.5">
                    <Image
                      src={project.image!.src}
                      alt=""
                      width={154}
                      height={96}
                      className="h-12 w-[4.8rem] shrink-0 rounded-lg object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[0.95rem] font-semibold leading-snug">{project.title}</span>
                      <span className="muted block text-sm">{note}</span>
                    </span>
                    <ArrowUpRightIcon width={17} height={17} className="accent-text mr-1.5 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>

            <ul className="subtle rise mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm" style={delay(5)}>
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
