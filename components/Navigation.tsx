'use client';

import { useEffect, useRef, useState } from 'react';
import { siteConfig } from '@/data/config';
import ThemeToggle from './ThemeToggle';
import Logo from './Logo';
import { FileIcon } from './icons';

const navLinks = [
  { name: 'Experience', href: '#experience' },
  { name: 'Projects', href: '#projects' },
  { name: 'About', href: '#about' },
  { name: 'Education', href: '#education' },
  { name: 'Contact', href: '#contact' },
];

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll spy: highlight the section currently under the nav.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActiveSection(e.target.id)),
      { rootMargin: '-90px 0px -70% 0px' }
    );
    // The hero is observed too, so returning to the top clears the highlight.
    ['#top', ...navLinks.map((l) => l.href)].forEach((href) => {
      const el = document.querySelector(href);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // One pill slides between links instead of each link lighting up on its own.
  const pillRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const pill = pillRef.current;
    if (!pill) return;
    const place = () => {
      const link = pill.parentElement?.querySelector<HTMLElement>('[aria-current]');
      pill.style.opacity = link ? '1' : '0';
      if (!link) return;
      pill.style.transform = `translateX(${link.offsetLeft}px)`;
      pill.style.width = `${link.offsetWidth}px`;
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [activeSection]);

  const isActive = (href: string) => activeSection === href.slice(1);

  return (
    <>
      <header
        className="fixed inset-x-0 top-0 z-50 transition-colors duration-200"
        style={{
          backgroundColor: isScrolled || isMenuOpen ? 'color-mix(in srgb, var(--bg) 88%, transparent)' : 'transparent',
          backdropFilter: isScrolled ? 'blur(10px)' : undefined,
          borderBottom: `1px solid ${isScrolled ? 'var(--border)' : 'transparent'}`,
        }}
      >
        <div className="container-page flex h-16 items-center justify-between">
          <a href="#top" className="flex items-center gap-3" aria-label={`${siteConfig.name}, back to top`}>
            <Logo />
            <span className="hidden sm:inline font-semibold tracking-tight">{siteConfig.name}</span>
          </a>

          <nav className="muted relative hidden lg:flex items-center gap-1" aria-label="Sections">
            <span ref={pillRef} className="nav-pill" aria-hidden />
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                aria-current={isActive(link.href) ? 'true' : undefined}
                className="relative rounded-lg px-3 py-2 text-[0.92rem] font-medium transition-colors hover:text-[var(--text)]"
                style={{ color: isActive(link.href) ? 'var(--text)' : undefined }}
              >
                {link.name}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <a
              href="/resume/Ivan_Makarenko_Resume.pdf"
              download
              className="btn btn-secondary hidden sm:inline-flex min-h-10 px-3.5 text-sm"
            >
              <FileIcon width={16} height={16} />
              Resume
            </a>
            <button
              type="button"
              className="icon-btn lg:hidden"
              style={{ color: 'var(--text)' }}
              onClick={() => setIsMenuOpen((o) => !o)}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.75}>
                {isMenuOpen ? (
                  <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </header>

      {isMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setIsMenuOpen(false)} />
          <nav
            className="fixed inset-x-0 top-16 space-y-1 px-5 pb-6 pt-3"
            style={{ backgroundColor: 'var(--bg)', borderBottom: '1px solid var(--border)' }}
            aria-label="Sections"
          >
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-lg font-medium"
                style={{ color: isActive(link.href) ? 'var(--text)' : 'var(--muted)' }}
              >
                {link.name}
              </a>
            ))}
            <a href="/resume/Ivan_Makarenko_Resume.pdf" download className="btn btn-primary mt-3 w-full">
              Download resume
            </a>
          </nav>
        </div>
      )}
    </>
  );
}
