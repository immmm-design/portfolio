import Image from 'next/image';
import { skillGroups, languages } from '@/data/skills';
import { education } from '@/data/education';
import Section from './Section';

function formatDate(dateStr: string): string {
  const [year, month] = dateStr.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

const schoolLogos: Record<string, string> = {
  columbia: '/logos/columbia.jpg',
  asu: '/logos/asu.png',
};

export default function SkillsAndEducation() {
  return (
    <>
      <Section id="skills" title="Skills">
        <dl className="spec">
          {skillGroups.map((group) => (
            <div key={group.title} className="grid gap-x-6 gap-y-1 sm:grid-cols-4">
              <dt className="tech muted text-[0.85rem] sm:pt-0.5">{group.title}</dt>
              <dd className="sm:col-span-3">{group.skills.join(', ')}</dd>
            </div>
          ))}
          <div className="grid gap-x-6 gap-y-1 sm:grid-cols-4">
            <dt className="tech muted text-[0.85rem] sm:pt-0.5">Languages</dt>
            <dd className="sm:col-span-3">{languages.join(', ')}, all fluent</dd>
          </div>
        </dl>
      </Section>

      <Section id="education" title="Education">
        <div className="entries">
          {education.map((edu) => {
            const expected = edu.endDate.includes('2026');
            const logo = schoolLogos[edu.id];
            return (
              <div key={edu.id} className="grid gap-x-6 gap-y-3 sm:grid-cols-4">
                <div className="tech muted space-y-1 text-[0.8rem] leading-snug">
                  <div>
                    {formatDate(edu.startDate)} – {formatDate(edu.endDate)}
                    {expected ? ' (expected)' : ''}
                  </div>
                  <div>{edu.location}</div>
                </div>
                <div className="flex gap-4 sm:col-span-3">
                  {logo && (
                    <Image
                      src={logo}
                      alt=""
                      width={52}
                      height={52}
                      className="h-[52px] w-[52px] flex-shrink-0 object-contain"
                    />
                  )}
                  <div>
                    <h3 className="heading text-[1.5rem]">{edu.degree}</h3>
                    <p className="mt-1 font-medium">{edu.institution}</p>
                    <p className="muted mt-2">{edu.note}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Section>
    </>
  );
}
