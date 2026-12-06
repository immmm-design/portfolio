import { siteConfig } from '@/data/config';

// Rendered at build time, so "last revised" is the month of the latest deploy.
const built = new Date();
const revised = built.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

export default function Footer() {
  return (
    <footer className="px-4 sm:px-8 lg:px-10">
      <div className="section-rule mx-auto flex max-w-[1180px] flex-wrap justify-between gap-2 py-8 text-sm">
        <p className="muted">
          © {built.getFullYear()} {siteConfig.name}
        </p>
        <p className="tech muted text-[0.8rem]">Last revised {revised}</p>
      </div>
    </footer>
  );
}
