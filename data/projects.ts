import { Project, MiniProject } from '@/types';

const NASA_PAGE =
  'https://psyche.ssl.berkeley.edu/get-involved/capstone-projects/capstone-projects-tungsten-class/robotic-explorer-for-hypothesized-surfaces-asu-f/';

// Every figure here traces to a dated source. Case studies follow the
// problem / role / work / outcome shape hiring managers expect.
export const projects: Project[] = [
  {
    id: 'perkpulse',
    title: 'PerkPulse',
    category: 'Web app',
    role: 'Creator & Product Lead',
    context: 'Columbia M.S. project, 2026',
    status: 'Live app',
    summary: 'Puts every credit card perk on one calendar, so you use it before it expires.',
    metrics: ['Live demo, no sign-up', '20/20 valid parser outputs'],
    tags: ['Next.js', 'TypeScript', 'Supabase', 'Claude Code'],
    image: {
      src: '/projects/perkpulse-app.jpg',
      alt: 'PerkPulse home page: "Your card credits expire. See which, and when." above a timeline of card credits',
    },
    caseStudy: {
      problem:
        'Premium cards pay people back in small credits that reset on different days. Miss a date and the money is gone.',
      role: 'Creator and product lead. Built solo with Claude Code as a Columbia M.S. project.',
      work: [
        'Put every credit on **one twelve-month timeline** that shows what was used, missed, and about to expire.',
        'Added a card advisor that ranks cards for a purchase, and a calendar export for every deadline.',
        'In the first version, had GPT-4o-mini turn benefit terms into **13 structured fields**, with a confidence rating on every result so people could check it before saving.',
        'Chose plain keyword rules for the card advisor, because a model call would only add delay.',
        'Shipped on Next.js, TypeScript, and Supabase PostgreSQL, with unit and browser tests on every push and automated GitHub-to-Vercel releases.',
      ],
      outcome: [
        'First version, in controlled tests: **20/20 valid outputs** from the GPT-4o-mini parser, and **28/30 correct categories** from the advisor\u2019s keyword rules, with no model involved.',
        'Live now with a sample wallet, no sign-up needed. The demo runs on plain rules, and AI is optional.',
      ],
    },
    link: 'https://perk-pulse-zeta.vercel.app/',
    linkText: 'Open the app',
    sideLink: { label: 'GitHub', href: 'https://github.com/immmm-design/PerkPulse' },
  },
  {
    id: 'foldride',
    title: 'FoldRide Pro',
    category: 'Consumer hardware',
    role: 'Inventor & Product Lead',
    context: 'Foldable electric skateboard, 2025 – Present',
    status: 'Patent pending',
    summary: 'A foldable electric skateboard for commuters, taken from concept to production-intent design.',
    metrics: ['500 riders gave feedback', '70% would buy'],
    tags: ['DFM', 'Concept testing', 'Factory partner'],
    caseStudy: {
      problem:
        'Commuters need a board that folds down to carry and still holds up on the street.',
      role: 'Inventor and product lead.',
      work: [
        'Tested the sub-$999 target price in concept feedback from **500 prospective riders**.',
        'Took the design through **6 drawing revisions** to production-intent STEP files.',
        'Planned the first prototype build, cost, and timeline with a factory partner.',
      ],
      outcome: [
        '**70%** of prospective riders said they would buy at the target price.',
        'Filed a **U.S. provisional patent application**. Visual details are withheld while it is pending.',
      ],
    },
  },
  {
    id: 'nasa-psyche',
    title: 'NASA Psyche Rover',
    category: 'Robotics',
    role: 'Team Lead & Electrical Subsystem Owner',
    context: 'NASA Psyche capstone, ASU, 2024',
    status: 'Prototype delivered',
    summary: 'An asteroid rover concept for near-zero gravity, prototyped and tested by a team I led.',
    metrics: ['Led a team of 4', '360° turns without reversing'],
    tags: ['Robotics', 'Electrical systems', 'Space'],
    image: {
      src: '/projects/psyche-rover.jpg',
      alt: 'Inside the rover prototype: drive motors, battery, wiring, receiver, and motor controller',
      credit: 'Photo: NASA Psyche Student Collaborations',
    },
    caseStudy: {
      problem:
        'Design a rover for the asteroid 16 Psyche: near-zero gravity, no atmosphere, and metallic dust terrain.',
      role: 'Proposed the rover concept, led the four-person team, and owned the full electrical subsystem.',
      work: [
        'Led the team from system requirements through prototyping and testing, modifying a purchased rover to fit our concept.',
        'Owned the electrical subsystem from power distribution to motor control.',
        'Enabled **360-degree turns without reversing** through independent wheel speed and direction control.',
        'Resolved a design risk from **NASA Psyche mentor review** by replacing hydraulic actuation with vacuum-compatible springs.',
      ],
      outcome: ['Delivered the prototype and tested it on Earth-analog terrain.'],
    },
    demo: {
      hash: 'drive-the-rover',
      action: 'Drive the rover',
      title: 'Drive Hermes',
      description: 'A simplified simulation of our rover on a pocket-sized Psyche.',
    },
    link: NASA_PAGE,
    linkText: 'Open the NASA page',
    sideLink: { label: 'NASA page', href: NASA_PAGE },
  },
];

export const additionalProjects: MiniProject[] = [
  {
    id: 'job-board-scanner',
    title: 'Job board scanner',
    context: 'Personal tool, 2026',
    description:
      'Reads 172 company job boards through the Ashby, Greenhouse, and Lever APIs and writes one ranked report. Code settles the clear cuts on pay, experience, and title, and AI reads only what needs judgment. After one report went out without its links, I added a script that blocks any report with a missing link or a wrong role count. Built with Claude Code, with 927 automated tests.',
    tags: ['Python', 'REST APIs', 'AI workflow', 'Claude Code'],
  },
  {
    id: 'stock-list-assistant',
    title: 'Stock list assistant',
    context: 'Personal tool, 2026',
    description:
      'An AI assistant that answers questions about my stock list from one live Google Sheet, and checks a planned buy against live charts through MCP. When two fields in the sheet disagree, it asks for a check and gives no buy signal. It never places an order. Built with Claude Code, with 466 automated tests.',
    tags: ['MCP', 'Python', 'Guardrails', 'Claude Code'],
  },
  {
    id: 'asl-translator',
    title: 'Live ASL translator',
    context: 'Columbia, AI for Good',
    description:
      'An avatar that signs spoken English in American Sign Language live, so an event can put it on a screen in front of the crowd. Speech recognition runs on the Deepgram API, and rules turn the English into ASL order. I came up with the idea after hearing about unqualified interpreters at major events, and built it with a teammate.',
    tags: ['Deepgram API', 'React', 'TypeScript', 'Accessibility'],
  },
  {
    id: 'solar-hat',
    title: 'Wearable heat-stroke prevention prototype',
    context: 'Embedded hardware',
    description:
      'Arduino-based hat with temperature and humidity sensors, a custom PCB designed in Cadence, and threshold alerts for outdoor workers. Early survey feedback showed initial interest.',
    tags: ['Embedded systems', 'PCB design'],
  },
];
