import { experiences } from '@/data/experience';
import { itemsFor } from '@/data/bom';
import RichText from './RichText';
import Section from './Section';

function formatDate(dateStr: string): string {
  if (dateStr === 'Present') return 'Present';
  const [year, month] = dateStr.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export default function Experience() {
  return (
    <Section
      id="experience"
      title="Experience"
      intro="Factory floors in China, mining infrastructure, off-road manufacturing, and my own consulting practice. Different industries, same job: turn requirements into decisions that hold up in production."
    >
      <ol className="entries">
        {experiences.map((exp) => {
          const items = itemsFor(`#exp-${exp.id}`);
          return (
            <li key={exp.id} id={`exp-${exp.id}`} className="grid gap-x-6 gap-y-3 sm:grid-cols-4">
              <div className="tech muted space-y-1 text-[0.8rem] leading-snug">
                <div>
                  {formatDate(exp.startDate)} – {formatDate(exp.endDate)}
                </div>
                <div>{exp.location}</div>
                {exp.arrangement && <div>{exp.arrangement}</div>}
                {items.length > 0 && (
                  <div className="flex gap-1.5 pt-1.5" style={{ color: 'var(--ink)' }}>
                    {items.map((n) => (
                      <span key={n} className="balloon balloon-sm" title={`Parts list item ${n}`}>
                        {n}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="sm:col-span-3">
                <h3 className="heading text-[1.6rem]">{exp.role}</h3>
                <p className="mt-1 font-medium">{exp.company}</p>
                <ul className="dash-list measure mt-4 space-y-2.5">
                  {exp.bullets.map((bullet, i) => (
                    <li key={i} className="muted">
                      <RichText text={bullet} />
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
