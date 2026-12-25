'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { projects, additionalProjects } from '@/data/projects';
import type { Project } from '@/types';
import DemoDialog, { type DemoHandle } from './DemoDialog';
import RichText from './RichText';
import Section from './Section';
import { ArrowRightIcon, ArrowUpRightIcon, CloseIcon, PlayIcon } from './icons';

const RoverDrive = dynamic(() => import('./RoverDrive'), { ssr: false });

/** FoldRide's visuals are withheld while the patent is pending, so it gets a typographic cover. */
function PatentCover() {
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 pb-12 pt-5 text-center"
      style={{
        background:
          'radial-gradient(120% 90% at 85% 10%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 60%), var(--surface-2)',
      }}
    >
      <span className="display text-[2rem] leading-none">FoldRide Pro</span>
      <span className="chip chip-accent">U.S. provisional patent filed</span>
      <span className="subtle text-xs">Visual details withheld while patent is pending</span>
    </div>
  );
}

/** Focus the dialog itself, so opening it by mouse does not ring the close button. */
function show(dialog: HTMLDialogElement) {
  dialog.showModal();
  dialog.focus({ preventScroll: true });
}

function OutsideLink({ href, label, primary }: { href: string; label: string; primary?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`btn ${primary ? 'btn-primary' : 'btn-secondary'} min-h-10 px-3 text-sm`}
    >
      {label}
      <ArrowUpRightIcon width={15} height={15} />
    </a>
  );
}

function CaseStudyDialog({ project, dialogRef }: { project: Project; dialogRef: React.RefObject<HTMLDialogElement | null> }) {
  const titleId = `cs-${project.id}-title`;
  const close = () => dialogRef.current?.close();
  const cs = project.caseStudy;

  return (
    <dialog
      ref={dialogRef}
      className="case-study"
      tabIndex={-1}
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
        <span className="eyebrow">Project details</span>
        <button
          type="button"
          onClick={close}
          aria-label="Close project details"
          className="icon-btn -mr-2"
        >
          <CloseIcon />
        </button>
      </div>

      <div className="overflow-y-auto px-6 pb-8 pt-6 sm:px-8" style={{ maxHeight: 'calc(100dvh - 9rem)' }}>
        <p className="eyebrow accent-text">{project.category}</p>
        <h3 id={titleId} className="display mt-2 text-[2.4rem]">
          {project.title}
        </h3>
        <p className="muted mt-1">
          {project.role}. {project.context}.
        </p>
        {project.link && (
          <div className="mt-5 flex flex-wrap gap-2">
            <OutsideLink href={project.link} label={project.linkText!} primary />
            {project.sideLink && project.sideLink.href !== project.link && (
              <OutsideLink href={project.sideLink.href} label={project.sideLink.label} />
            )}
          </div>
        )}

        {project.image && (
          <figure className="mt-6 overflow-hidden rounded-xl" style={{ border: '1px solid var(--border)' }}>
            <Image src={project.image.src} alt={project.image.alt} width={1200} height={750} className="h-auto w-full" />
            {project.image.credit && (
              <figcaption className="subtle px-3 py-2 text-xs">{project.image.credit}</figcaption>
            )}
          </figure>
        )}

        <dl className="mt-7 space-y-6">
          <div>
            <dt className="eyebrow">Problem</dt>
            <dd className="mt-1.5 text-[1.05rem]">{cs.problem}</dd>
          </div>
          <div>
            <dt className="eyebrow">My role</dt>
            <dd className="mt-1.5">{cs.role}</dd>
          </div>
          <div>
            <dt className="eyebrow">What I did</dt>
            <dd>
              <ul className="bullets muted mt-2 space-y-2">
                {cs.work.map((w, i) => (
                  <li key={i}><RichText text={w} /></li>
                ))}
              </ul>
            </dd>
          </div>
          <div>
            <dt className="eyebrow">Outcome</dt>
            <dd>
              <ul className="bullets mt-2 space-y-2">
                {cs.outcome.map((o, i) => (
                  <li key={i}><RichText text={o} /></li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>

        <div className="mt-7 pt-6" style={{ borderTop: '1px solid var(--border)' }}>
          <div className="flex flex-wrap gap-2">
            {project.tags.map((t) => (
              <span key={t} className="chip">{t}</span>
            ))}
          </div>
        </div>
      </div>
    </dialog>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const demoRef = useRef<DemoHandle>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const { demo } = project;

  // Demos have their own links, so one can be sent straight to someone.
  const hash = demo && `#${demo.hash}`;
  useEffect(() => {
    if (!hash) return;
    const openFromLink = () => {
      if (window.location.hash === hash) demoRef.current?.open();
    };
    openFromLink();
    window.addEventListener('hashchange', openFromLink);
    return () => window.removeEventListener('hashchange', openFromLink);
  }, [hash]);

  const clearHash = () => {
    if (window.location.hash === hash) window.history.replaceState(null, '', window.location.pathname);
  };

  /** Open the case study, with the card's picture growing into the dialog's. */
  const openCaseStudy = () => {
    const dialog = dialogRef.current;
    const cover = coverRef.current?.querySelector('img');
    const picture = dialog?.querySelector('img');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!dialog) return;
    if (!cover || !picture?.complete || !picture.naturalWidth || calm || !('startViewTransition' in document)) {
      show(dialog);
      return;
    }
    cover.style.viewTransitionName = 'project-cover';
    document
      .startViewTransition(() => {
        cover.style.viewTransitionName = '';
        show(dialog);
        picture.style.viewTransitionName = 'project-cover';
      })
      .finished.finally(() => {
        picture.style.viewTransitionName = '';
      });
  };

  /** Anywhere on the card opens the details, except its own links and buttons. */
  const openFromCard = (event: React.MouseEvent) => {
    // The dialogs sit inside the card, so their clicks arrive here too.
    if ((event.target as Element).closest('a, button, dialog')) return;
    // Selecting text on the card is not a request to open it.
    if (window.getSelection()?.toString()) return;
    openCaseStudy();
  };

  /** Fetch the large picture on intent, ready for the transition above. */
  const warmCaseStudy = () => {
    const image = dialogRef.current?.querySelector('img');
    if (image) image.loading = 'eager';
  };

  return (
    <article
      id={demo?.hash ?? project.id}
      className="card card-lift project-card flex scroll-mt-24 cursor-pointer flex-col overflow-hidden"
      onPointerEnter={warmCaseStudy}
      onClick={openFromCard}
    >
      <div ref={coverRef} className="relative aspect-[16/10] overflow-hidden" style={{ borderBottom: '1px solid var(--border)' }}>
        {project.image ? (
          <Image
            src={project.image.src}
            alt={project.image.alt}
            fill
            sizes="(min-width: 1120px) 360px, (min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <PatentCover />
        )}
        <span className="chip absolute bottom-3 left-3" style={{ background: 'var(--surface)' }}>
          {project.category}
        </span>
        {/* The patent cover already states its own status. */}
        {project.image && (
          <span className="chip absolute bottom-3 right-3" style={{ background: 'var(--surface)' }}>
            {project.status}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="subtle text-sm">{project.context}</p>
        <h3 className="mt-1 text-[1.3rem] font-semibold tracking-tight">{project.title}</h3>
        <p className="muted mt-2">{project.summary}</p>

        <div className="chip-line mt-4">
          {project.metrics.map((m) => (
            <span key={m} className="chip chip-accent">{m}</span>
          ))}
        </div>

        <div className="mt-auto pt-6">
          {(project.link || demo) && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {demo ? (
                <button type="button" onClick={() => demoRef.current?.open()} className="btn btn-primary min-h-10 px-3 text-sm">
                  <PlayIcon width={14} height={14} />
                  {demo.action}
                </button>
              ) : (
                <OutsideLink href={project.link!} label={project.linkText!} primary />
              )}
              {project.sideLink && <OutsideLink href={project.sideLink.href} label={project.sideLink.label} />}
            </div>
          )}
          <button
            type="button"
            onClick={openCaseStudy}
            aria-label={`Read more about ${project.title}`}
            className="accent-text inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold"
          >
            Read more
            <ArrowRightIcon width={16} height={16} className="read-more-arrow" />
          </button>
        </div>
      </div>

      <CaseStudyDialog project={project} dialogRef={dialogRef} />
      {demo && (
        <DemoDialog ref={demoRef} title={demo.title} description={demo.description} onClose={clearHash}>
          <RoverDrive
            onCaseStudy={() => {
              demoRef.current?.close();
              if (dialogRef.current) show(dialogRef.current);
            }}
          />
        </DemoDialog>
      )}
    </article>
  );
}

export default function Projects() {
  return (
    <Section
      id="projects"
      title="Projects"
      description="A live web app, a patent-pending consumer device, and a NASA-mentored rover."
    >
      <div className="grid gap-5 md:grid-cols-2 min-[70rem]:grid-cols-3">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>

      <h3 className="eyebrow mt-10">Also built</h3>
      <div className="mt-4 grid gap-5 md:grid-cols-2">
        {additionalProjects.map((mini) => (
          <article key={mini.id} className="card flex flex-col p-5 sm:p-6">
            {mini.context && <p className="subtle text-sm">{mini.context}</p>}
            <h4 className="text-[1.1rem] font-semibold tracking-tight">{mini.title}</h4>
            <p className="muted mt-2 text-[0.95rem]">{mini.description}</p>
            <div className="mt-auto flex flex-wrap gap-2 pt-4">
              {mini.tags.map((t) => (
                <span key={t} className="chip">{t}</span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
