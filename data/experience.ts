import { Experience } from '@/types';

export const experiences: Experience[] = [
  {
    id: 'sourceone',
    company: 'SourceOne Ltd',
    role: 'Product Manager',
    location: 'Hong Kong',
    arrangement: 'Part-time remote, then full-time on-site',
    startDate: '2026-02',
    endDate: '2026-08',
    summary: 'Evaluated factories across China and turned U.S. customer requirements into supplier decisions.',
    highlights: ['10 factories evaluated', '3 U.S. customer programs', 'Toyota USA'],
    bullets: [
      'Evaluated **10 automated factories** in China on site for production capability, process controls, manufacturability, and supplier risk, inspecting casting, forging, machining, and laser cutting against engineering drawings.',
      'Translated requirements from **3 U.S. customers** (Mainspring Energy, Toyota USA, Rough Country) into prioritized technical issues, risks, and next steps for cross-functional engineering, quality, and sourcing teams.',
      'Coordinated product validation and supplier performance reviews on existing customer programs to **protect key accounts**.',
      'Presented each factory recommendation to **customers and senior product leadership**, backed by supplier evaluations, quality reports, product-testing observations, and recurring progress reports.',
    ],
  },
  {
    id: 'freelance',
    company: 'Independent Consulting',
    role: 'Founder & Technology Consultant',
    location: 'Remote',
    startDate: '2019-06',
    endDate: '2025-12',
    summary: 'Ran a technology consulting practice, taking software, web, and analytics products from discovery to delivery.',
    highlights: ['20+ retainer clients', '10+ products delivered'],
    bullets: [
      'Took **10+ software, web, and analytics products** for startup, construction, legal, and retail clients from discovery through delivery and iteration across 3+ years of technical product and program work.',
      'Planned roadmaps with **20+ retainer clients** as their primary point of contact for requirements and delivery.',
    ],
  },
  {
    id: 'stantec',
    company: 'Stantec',
    role: 'Automation Engineering Intern',
    location: 'Chandler, AZ',
    startDate: '2024-06',
    endDate: '2024-08',
    summary: 'Audited legacy electrical schematics and Revit models for mining infrastructure projects.',
    highlights: ['90 schematics audited', '25% corrected', '12 projects'],
    bullets: [
      'Caught discrepancies in **25% of 90 legacy electrical schematics** across 12 mining infrastructure projects and corrected the matching Revit models ahead of multidisciplinary design reviews.',
      'Standardized Revit templates and built an Excel tracker that centralized documentation across electrical, mechanical, and civil teams, improving consistency and project visibility.',
    ],
  },
  {
    id: 'addictive-desert',
    company: 'Addictive Desert Designs',
    role: 'New Product Development Intern',
    location: 'Mesa, AZ',
    startDate: '2023-06',
    endDate: '2023-08',
    summary: 'Developed off-road truck components and helped bring robotic welding cells into production.',
    highlights: ['~30% shorter design cycles', '2 robotic welding cells'],
    bullets: [
      'Supported layout, fixturing, and controller setup for **2 OTC DAIHEN robotic welding cells now in production**, after developing truck components from laser scanning and SolidWorks CAD through assembly and testing.',
      'Cut design cycles by **approximately 30%** with a fitment database covering 50+ truck models that reduced repeat research.',
    ],
  },
];
