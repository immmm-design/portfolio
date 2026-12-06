import Image from 'next/image';
import { skillGroups } from '@/data/skills';
import { education } from '@/data/education';
import Section from './Section';

const schoolLogos: Record<string, string> = {
  columbia: '/logos/columbia.jpg',
  asu: '/logos/asu.png',
};

function formatDate(dateStr: string): string {
  const [year, month] = dateStr.split('-');
  return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

export default function SkillsAndEducation() {
  return (
    <Section id="education" title="Education & skills">
      <div className="grid gap-5 md:grid-cols-2">
        {education.map((edu) => {
          const expected = edu.endDate.includes('2026');
          return (
            <article key={edu.id} className="card flex gap-5 p-6">
              {schoolLogos[edu.id] && (
                <Image
                  src={schoolLogos[edu.id]}
                  alt=""
                  width={60}
                  height={60}
                  className="h-[60px] w-[60px] flex-shrink-0 rounded-lg object-contain"
                />
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[1.15rem] font-semibold tracking-tight">{edu.degree}</h3>
                  {expected && <span className="chip chip-accent">In progress</span>}
                </div>
                <p className="mt-0.5 font-medium">{edu.institution}</p>
                <p className="subtle mt-0.5 text-sm">
                  {formatDate(edu.startDate)} – {formatDate(edu.endDate)}, {edu.location}
                </p>
                <p className="muted mt-3 text-[0.95rem]">{edu.note}</p>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {skillGroups.map((group) => (
          <div key={group.title} className="card p-6">
            <h3 className="eyebrow">{group.title}</h3>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {group.skills.map((s) => (
                <li key={s} className="chip whitespace-normal rounded-lg">{s}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
