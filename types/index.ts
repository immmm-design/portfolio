export interface Experience {
  id: string;
  company: string;
  role: string;
  location: string;
  /** Optional working arrangement shown next to the location, e.g. remote to on-site. */
  arrangement?: string;
  startDate: string;
  endDate: string;
  /** One line a recruiter can read without expanding the entry. */
  summary: string;
  /** Two or three short figures shown as chips on the collapsed entry. */
  highlights: string[];
  bullets: string[];
}

export interface CaseStudy {
  problem: string;
  role: string;
  work: string[];
  outcome: string[];
}

export interface Project {
  id: string;
  title: string;
  category: string;
  role: string;
  context: string;
  status: string;
  /** One-line card description. */
  summary: string;
  metrics: string[];
  tags: string[];
  image?: { src: string; alt: string; credit?: string };
  caseStudy: CaseStudy;
  /** Hands-on demo offered on the card. */
  demo?: { /** Opens the demo when it is the URL hash. */ hash: string; action: string; title: string; description: string };
  /** Second outside link, shown beside the card title. */
  sideLink?: { label: string; href: string };
  link?: string;
  linkText?: string;
}

export interface MiniProject {
  id: string;
  title: string;
  context?: string;
  description: string;
  tags: string[];
}

export interface SkillGroup {
  title: string;
  skills: string[];
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  location: string;
  startDate: string;
  endDate: string;
  note: string;
}

export interface SiteConfig {
  name: string;
  title: string;
  description: string;
  email: string;
  phone?: string;
  location: string;
  linkedin: string;
  github?: string;
  accentColor: string;
  animationsEnabled: boolean;
}
