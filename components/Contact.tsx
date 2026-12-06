'use client';

import { useState } from 'react';
import { siteConfig } from '@/data/config';
import { ArrowUpRightIcon, CheckIcon, CopyIcon, FileIcon, LinkedInIcon, PhoneIcon } from './icons';

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard can be unavailable (permissions, insecure context); the
      // value stays visible and linked, so there is nothing else to do.
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      title={copied ? 'Copied' : `Copy ${label}`}
      className="rounded-lg p-2 transition-colors hover:bg-[var(--surface-2)]"
      style={{ color: copied ? '#3fb950' : 'var(--muted)', border: '1px solid var(--border)' }}
    >
      {copied ? <CheckIcon width={16} height={16} /> : <CopyIcon width={16} height={16} />}
    </button>
  );
}

const rows = [
  {
    label: 'LinkedIn',
    detail: 'linkedin.com/in/ivanmakarenko',
    href: siteConfig.linkedin,
    icon: LinkedInIcon,
    external: true,
  },
  {
    label: 'Resume',
    detail: 'Download PDF',
    href: '/resume/Ivan_Makarenko_Resume.pdf',
    icon: FileIcon,
    download: true,
  },
  ...(siteConfig.phone
    ? [{ label: 'Phone', detail: siteConfig.phone, href: `tel:${siteConfig.phone.replace(/[^0-9+]/g, '')}`, icon: PhoneIcon }]
    : []),
];

export default function Contact() {
  return (
    <section id="contact" className="py-16 lg:py-24">
      <div className="container-page">
        <div className="card grid gap-10 p-7 sm:p-10 lg:grid-cols-2 lg:gap-16 lg:p-14">
          <div>
            <h2 className="display text-[clamp(2.4rem,5vw,3.5rem)]">Let&apos;s talk</h2>
            <p className="muted mt-4 max-w-[40ch] text-[1.05rem]">
              Hiring for a product, program, or other role in robotics, hardware, manufacturing, or
              AI? I&apos;d like to hear from you.
            </p>
            <p className="subtle mt-2 text-sm">Available January 2027. New York, NY, open to relocation.</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a href={`mailto:${siteConfig.email}`} className="link break-all text-[clamp(1.05rem,2vw,1.3rem)] font-medium">
                {siteConfig.email}
              </a>
              <CopyButton value={siteConfig.email} label="email address" />
            </div>
          </div>

          <ul className="self-center" style={{ borderTop: '1px solid var(--border)' }}>
            {rows.map(({ label, detail, href, icon: Icon, ...opts }) => (
              <li key={label} style={{ borderBottom: '1px solid var(--border)' }}>
                <a
                  href={href}
                  {...('external' in opts && opts.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  {...('download' in opts && opts.download ? { download: true } : {})}
                  className="group flex items-center gap-4 py-4"
                >
                  <span
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg"
                    style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}
                  >
                    <Icon width={17} height={17} />
                  </span>
                  <span className="flex-1">
                    <span className="block font-medium">{label}</span>
                    <span className="subtle block text-sm">{detail}</span>
                  </span>
                  <ArrowUpRightIcon className="subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
