import { Fragment } from 'react';
import { siteConfig } from '@/data/config';
import { bom } from '@/data/bom';

const columns = ['1', '2', '3', '4', '5', '6'];
const rows = ['A', 'B', 'C', 'D'];

const titleBlock = [
  { label: 'Role', value: 'Technical Product Manager' },
  { label: 'Focus', value: 'Robotics, manufacturing, AI-enabled products' },
  { label: 'Status', value: 'Available January 2027', status: true },
  { label: 'Base', value: 'New York, NY. Open to relocation' },
  { label: 'Education', value: 'M.S., Columbia University, December 2026' },
  { label: 'Languages', value: 'English, Russian, Ukrainian' },
];

/**
 * Sheet border with zone references, as on an engineering drawing. The four
 * edges draw in on load; labels and ticks sit just outside the frame.
 */
function SheetFrame() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <span className="sheet-line top" />
      <span className="sheet-line right" />
      <span className="sheet-line bottom" />
      <span className="sheet-line left" />

      <div className="hidden sm:block">
        {columns.map((label, i) => {
          const center = `${((i + 0.5) / columns.length) * 100}%`;
          const edge = `${(i / columns.length) * 100}%`;
          return (
            <Fragment key={label}>
              <span className="zone" style={{ top: '-1rem', left: center, transform: 'translateX(-50%)' }}>{label}</span>
              <span className="zone" style={{ bottom: '-1rem', left: center, transform: 'translateX(-50%)' }}>{label}</span>
              {i > 0 && (
                <>
                  <span className="zone-tick" style={{ top: '-0.4rem', left: edge, width: 1, height: '0.4rem' }} />
                  <span className="zone-tick" style={{ bottom: '-0.4rem', left: edge, width: 1, height: '0.4rem' }} />
                </>
              )}
            </Fragment>
          );
        })}
        {rows.map((label, i) => {
          const center = `${((i + 0.5) / rows.length) * 100}%`;
          const edge = `${(i / rows.length) * 100}%`;
          return (
            <Fragment key={label}>
              <span className="zone" style={{ left: '-0.9rem', top: center, transform: 'translateY(-50%)' }}>{label}</span>
              <span className="zone" style={{ right: '-0.9rem', top: center, transform: 'translateY(-50%)' }}>{label}</span>
              {i > 0 && (
                <>
                  <span className="zone-tick" style={{ left: '-0.4rem', top: edge, height: 1, width: '0.4rem' }} />
                  <span className="zone-tick" style={{ right: '-0.4rem', top: edge, height: 1, width: '0.4rem' }} />
                </>
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section id="hero" className="px-4 sm:px-8 lg:px-10 pt-24 pb-12 lg:pb-16">
      <div className="relative mx-auto max-w-[1180px]">
        <SheetFrame />

        <div className="sheet grid gap-10 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-8">
          {/* Name and pitch */}
          <div className="order-1 lg:col-span-7">
            <h1 className="display text-[clamp(3.5rem,10vw,7rem)]">
              Ivan
              <br />
              Makarenko
            </h1>
            <p className="heading mt-6 text-[clamp(1.4rem,2.6vw,2rem)] max-w-[22ch]">
              I turn customer needs and engineering constraints into manufacturable products.
            </p>
            <p className="muted mt-4 max-w-[46ch]">
              Robotics engineer turned technical product manager, finishing an M.S. in Technology
              Management at Columbia.
            </p>
          </div>

          {/* Actions: under the pitch on mobile, beside the title block on desktop */}
          <div className="order-2 lg:order-3 lg:col-span-4 lg:self-end">
            <div className="flex flex-wrap items-center gap-3">
              <a href="/resume/Ivan_Makarenko_Resume.pdf" download className="btn btn-solid">
                Download resume
              </a>
              <a href={`mailto:${siteConfig.email}`} className="btn btn-outline">
                Email me
              </a>
              <a
                href={siteConfig.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link ml-1 font-medium"
              >
                LinkedIn
              </a>
            </div>
          </div>

          {/* Parts list: the numbers, each linked to the entry that backs it */}
          <div className="order-3 lg:order-2 lg:col-span-5 lg:pt-2">
            <table className="parts-list">
              <caption className="field-label">Parts list</caption>
              <thead>
                <tr>
                  <th scope="col" className="field-label w-12">Item</th>
                  <th scope="col" className="field-label w-14">Qty</th>
                  <th scope="col" className="field-label">Description</th>
                </tr>
              </thead>
              <tbody>
                {bom.map((row, i) => (
                  <tr key={row.item} className="fill-in" style={{ '--i': i } as React.CSSProperties}>
                    <td>
                      <span className="balloon balloon-sm">{row.item}</span>
                    </td>
                    <td className="qty">{row.qty}</td>
                    <td>
                      {row.description}
                      <a href={row.ref.href} className="tech text-link block mt-0.5 text-[0.8rem] muted">
                        {row.ref.label}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Title block, bottom right as on a drawing */}
          <div className="order-4 lg:col-span-8">
            <div
              className="title-block grid-cols-2 sm:grid-cols-3 fill-in"
              style={{ '--i': bom.length } as React.CSSProperties}
            >
              {titleBlock.map((cell) => (
                <div key={cell.label} className={cell.status ? 'status' : undefined}>
                  <div className="field-label">{cell.label}</div>
                  <div className="value mt-1 text-[0.95rem] leading-snug">{cell.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
