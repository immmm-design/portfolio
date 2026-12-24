import { Project, MiniProject } from '@/types';

// Every figure here comes from the resume. Case studies follow the
// problem / role / work / outcome shape hiring managers expect.
export const projects: Project[] = [
  {
    id: 'perkpulse',
    title: 'PerkPulse AI',
    category: 'AI product',
    role: 'Creator & Product Lead',
    context: 'Columbia M.S. project, May 2026',
    status: 'Live prototype',
    summary: 'An LLM app that turns dense credit card guides into benefits you actually use.',
    metrics: ['20/20 valid outputs', '28/30 correct categories'],
    tags: ['Next.js', 'TypeScript', 'Supabase', 'GPT-4o-mini'],
    image: {
      src: '/projects/perkpulse.jpg',
      alt: 'PerkPulse dashboard showing the next best action and benefits available this period',
    },
    caseStudy: {
      problem:
        'Cardholders leave benefits unused because the details are buried in dense issuer guides.',
      role: 'Creator and product lead. Built solo with Claude Code as a Columbia M.S. project.',
      work: [
        'Turned each issuer guide into **13 structured fields** and a short list of monthly actions.',
        'Built and deployed on Next.js, TypeScript, and Supabase PostgreSQL, with automated GitHub-to-Vercel CI/CD releases.',
        'Added schema-constrained JSON, confidence ratings, human review, and fallback logic to 2 GPT-4o-mini workflows.',
      ],
      outcome: [
        'Reached **20/20 valid outputs** and **28/30 correct category detections** in controlled tests.',
        'Shipped as a live prototype.',
      ],
    },
    demo: {
      kind: 'parser',
      hash: 'run-the-parser',
      action: 'Run the parser',
      title: 'Benefit text in, structured data out',
      description: 'Pick a line of credit card fine print and parse it.',
    },
    link: 'https://perk-pulse-zeta.vercel.app/',
    linkText: 'Open live prototype',
  },
  {
    id: 'foldride',
    title: 'FoldRide Pro',
    category: 'Consumer hardware',
    role: 'Inventor & Product Lead',
    context: 'Foldable electric skateboard, 2025 – Present',
    status: 'Patent pending',
    summary: 'A foldable electric skateboard for commuters, taken from concept to production-intent design.',
    metrics: ['500 riders surveyed', '70% would buy'],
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
    summary: 'An asteroid rover concept for near-zero gravity, built and tested by a team I led.',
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
        'Led the team from system requirements through prototyping and testing.',
        'Owned the electrical subsystem from power distribution to motor control.',
        'Enabled **360-degree turns without reversing** through independent wheel speed and direction control.',
        'Resolved a design risk from **NASA Psyche mentor review** by replacing hydraulic actuation with vacuum-compatible springs.',
      ],
      outcome: ['Delivered the prototype and tested it on Earth-analog terrain.'],
    },
    demo: {
      kind: 'rover',
      hash: 'drive-the-rover',
      action: 'Drive the rover',
      title: 'Drive Hermes',
      description: 'A simplified simulation of our rover on a pocket-sized Psyche.',
    },
    link: 'https://psyche.ssl.berkeley.edu/get-involved/capstone-projects/capstone-projects-tungsten-class/robotic-explorer-for-hypothesized-surfaces-asu-f/',
    linkText: 'View on the NASA Psyche site',
  },
];

export const additionalProjects: MiniProject[] = [
  {
    id: 'solar-hat',
    title: 'Wearable heat-stroke prevention prototype',
    description:
      'Arduino-based hat with temperature and humidity sensors, a custom Cadence PCB, and threshold alerts for outdoor workers. Early survey feedback showed initial interest.',
    tags: ['Embedded systems', 'PCB design'],
  },
];
