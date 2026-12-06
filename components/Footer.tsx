import { siteConfig } from '@/data/config';
import Logo from './Logo';

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="pb-10">
      <div className="container-page flex flex-wrap items-center justify-between gap-4 pt-8" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="flex items-center gap-3">
          <Logo size={28} />
          <span className="subtle text-sm">
            © {year} {siteConfig.name}
          </span>
        </div>
        <a href="#top" className="subtle text-sm transition-colors hover:text-[var(--text)]">
          Back to top
        </a>
      </div>
    </footer>
  );
}
