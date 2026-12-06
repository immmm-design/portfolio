import { projects, additionalProjects } from '@/data/projects';
import { itemsFor } from '@/data/bom';
import RichText from './RichText';
import Section from './Section';

// Context and status strings are stored as "a · b"; the side column sets
// each part on its own line instead.
const parts = (value: string) => value.split(' · ');

export default function Projects() {
  return (
    <Section
      id="projects"
      title="Projects"
      intro="A tested LLM product, a patent-pending consumer device, and a NASA-mentored rover."
    >
      <div className="entries">
        {projects.map((project) => {
          const items = itemsFor(`#project-${project.id}`);
          return (
            <article key={project.id} id={`project-${project.id}`} className="grid gap-x-6 gap-y-3 sm:grid-cols-4">
              <div className="tech muted space-y-1 text-[0.8rem] leading-snug">
                {items.length > 0 && (
                  <div className="flex gap-1.5 pb-1.5" style={{ color: 'var(--ink)' }}>
                    {items.map((n) => (
                      <span key={n} className="balloon" title={`Parts list item ${n}`}>
                        {n}
                      </span>
                    ))}
                  </div>
                )}
                {parts(project.context).map((line) => (
                  <div key={line}>{line}</div>
                ))}
                {project.status && (
                  <div className="pt-2" style={{ color: 'var(--ink)' }}>
                    {parts(project.status).map((line) => (
                      <div key={line}>{line}</div>
                    ))}
                  </div>
                )}
              </div>

              <div className="sm:col-span-3">
                <h3 className="heading text-[2rem]">{project.title}</h3>
                <p className="mt-1 font-medium">{project.role}</p>
                <ul className="dash-list measure mt-4 space-y-2.5">
                  {project.description.map((line, i) => (
                    <li key={i} className="muted">
                      <RichText text={line} />
                    </li>
                  ))}
                </ul>
                <p className="tech muted mt-4 text-[0.8rem]">{project.tags.join(', ')}</p>
                {project.link && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link mt-4 inline-block font-medium"
                  >
                    {project.linkText || 'Learn more'}
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {additionalProjects.length > 0 && (
        <div className="section-rule mt-10 pt-8">
          <h3 className="heading text-xl">Also built</h3>
          <div className="mt-4 space-y-5">
            {additionalProjects.map((mini) => (
              <div key={mini.id} className="measure">
                <p className="font-semibold">{mini.title}</p>
                <p className="muted mt-1">{mini.description}</p>
                <p className="tech muted mt-1.5 text-[0.8rem]">{mini.tags.join(', ')}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </Section>
  );
}
