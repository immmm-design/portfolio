'use client';

import { useState } from 'react';
import { siteConfig } from '@/data/config';
import Section from './Section';

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be unavailable (permissions, insecure context); the
      // value stays visible and linked, so there is nothing else to do.
    }
  };

  return (
    <button
      onClick={copy}
      aria-label={`Copy ${label}`}
      title={`Copy ${label}`}
      className="tech text-[0.8rem] underline decoration-[var(--line)] underline-offset-4 hover:text-[var(--redline)]"
      style={{ color: 'var(--ink-2)' }}
    >
      <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
    </button>
  );
}

const rowClass = 'grid gap-x-6 gap-y-1 sm:grid-cols-4';
const labelClass = 'tech muted text-[0.85rem] sm:pt-0.5';

export default function Contact() {
  return (
    <Section
      id="contact"
      title="Contact"
      intro="Hiring a technical product manager for robotics, hardware, or AI-enabled products? I'd like to hear from you."
    >
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <a
          href={`mailto:${siteConfig.email}`}
          className="heading text-link break-all text-[clamp(1.5rem,4vw,2.6rem)]"
        >
          {siteConfig.email}
        </a>
        <CopyButton value={siteConfig.email} label="email address" />
      </div>

      <dl className="spec mt-8">
        {siteConfig.phone && (
          <div className={rowClass}>
            <dt className={labelClass}>Phone</dt>
            <dd className="flex items-baseline gap-4 sm:col-span-3">
              <a href={`tel:${siteConfig.phone.replace(/[^0-9+]/g, '')}`} className="text-link">
                {siteConfig.phone}
              </a>
              <CopyButton value={siteConfig.phone} label="phone number" />
            </dd>
          </div>
        )}
        <div className={rowClass}>
          <dt className={labelClass}>LinkedIn</dt>
          <dd className="sm:col-span-3">
            <a href={siteConfig.linkedin} target="_blank" rel="noopener noreferrer" className="text-link">
              linkedin.com/in/ivanmakarenko
            </a>
          </dd>
        </div>
        <div className={rowClass}>
          <dt className={labelClass}>Resume</dt>
          <dd className="sm:col-span-3">
            <a href="/resume/Ivan_Makarenko_Resume.pdf" download className="text-link">
              Download PDF
            </a>
          </dd>
        </div>
        <div className={rowClass}>
          <dt className={labelClass}>Availability</dt>
          <dd className="sm:col-span-3">January 2027</dd>
        </div>
        <div className={rowClass}>
          <dt className={labelClass}>Location</dt>
          <dd className="sm:col-span-3">{siteConfig.location}. Open to relocation</dd>
        </div>
      </dl>
    </Section>
  );
}
