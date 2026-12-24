import type { ReactNode } from 'react';

interface SectionProps {
  id: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
}

/** Shared section frame: serif title, optional one-line description, content. */
export default function Section({ id, title, description, children }: SectionProps) {
  return (
    <section id={id} className="py-16 lg:py-24">
      <div className="container-page">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between lg:mb-12">
          <h2 className="display text-[clamp(2.25rem,4.5vw,3.25rem)]">{title}</h2>
          {description && <p className="muted text-pretty max-w-md sm:pb-1.5 sm:text-right">{description}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}
