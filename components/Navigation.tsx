'use client';

import { useState, useEffect } from 'react';
import { siteConfig } from '@/data/config';
import ThemeToggle from './ThemeToggle';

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
    const onScroll = () => setIsScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll spy: mark the section currently under the nav.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-100px 0px -75% 0px' }
    );
    navLinks.forEach((link) => {
      const el = document.querySelector(link.href);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const linkClass = (href: string) => {
    const active = activeSection === href.slice(1);
    return `text-[0.95rem] font-medium underline-offset-[0.45em] decoration-2 transition-colors ${
      active ? 'underline' : 'no-underline hover:underline'
    }`;
  };

  const linkStyle = (href: string) => {
    const active = activeSection === href.slice(1);
    return {
      color: active ? 'var(--ink)' : 'var(--ink-2)',
      textDecorationColor: active ? 'var(--redline)' : 'var(--line)',
    };
  };

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-50 transition-colors duration-200"
        style={{
          backgroundColor: isScrolled || isMenuOpen ? 'var(--paper)' : 'transparent',
          borderBottom: `1px solid ${isScrolled ? 'var(--line)' : 'transparent'}`,
        }}
      >
        <div className="mx-auto max-w-[1180px] px-4 sm:px-8 lg:px-10">
          <div className="flex h-16 items-center justify-between">
            <a href="#hero" className="heading text-xl" style={{ color: 'var(--ink)' }}>
              {siteConfig.name}
            </a>

            <div className="hidden lg:flex items-center gap-7">
              {navLinks.map((link) => (
                <a key={link.name} href={link.href} className={linkClass(link.href)} style={linkStyle(link.href)}>
                  {link.name}
                </a>
              ))}
              <ThemeToggle />
              <a href="/resume/Ivan_Makarenko_Resume.pdf" download className="btn btn-solid min-h-10 text-sm">
                Resume
              </a>
            </div>

            <div className="lg:hidden flex items-center gap-1">
              <ThemeToggle />
              <button
                className="p-2"
                style={{ color: 'var(--ink)' }}
                onClick={() => setIsMenuOpen((open) => !open)}
                aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={isMenuOpen}
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.75}>
                  {isMenuOpen ? (
                    <path strokeLinecap="square" d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="square" d="M4 7h16M4 12h16M4 17h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {isMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black/20" onClick={() => setIsMenuOpen(false)} />
          <div
            className="fixed top-16 left-0 right-0 px-4 sm:px-8 py-5 space-y-4"
            style={{ backgroundColor: 'var(--paper)', borderBottom: '1px solid var(--line)' }}
          >
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className={`block text-lg ${linkClass(link.href)}`}
                style={linkStyle(link.href)}
              >
                {link.name}
              </a>
            ))}
            <a href="/resume/Ivan_Makarenko_Resume.pdf" download className="btn btn-solid w-full">
              Download resume
            </a>
          </div>
        </div>
      )}
    </>
  );
}
