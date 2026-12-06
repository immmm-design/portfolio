import type { ReactNode } from 'react';

interface SectionProps {
  id: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}

/**
 * Shared section layout: the heading sits in a left column that stays in
 * view while its content scrolls, so a reader always knows where they are.
 */
export default function Section({ id, title, intro, children }: SectionProps) {
  return (
    <section id={id} className="px-4 sm:px-8 lg:px-10">
      <div className="section-rule mx-auto max-w-[1180px] py-16 lg:py-24">
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-12">
          <header className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
            <h2 className="heading text-[clamp(2.1rem,4vw,3rem)]">{title}</h2>
            {intro && <p className="muted mt-3 max-w-[36ch]">{intro}</p>}
          </header>
          <div className="lg:col-span-8">{children}</div>
        </div>
      </div>
    </section>
  );
}
