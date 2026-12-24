# Ivan Makarenko - Portfolio Website

Portfolio site for Ivan Makarenko, a robotics engineer turned technical product manager. Built with Next.js, TypeScript, and Tailwind CSS.

## Design

Built for a recruiter's first 30 seconds, following patterns shared by strong personal portfolios:

- **Hero answers "who is this?" at a glance**: availability status, name, one-line pitch, two clear actions (view work, download resume), logistics (location, degree), and a photo card showing the most recent role.
- **Credibility strip** of recognizable employers, customers, and programs.
- **Experience** as compact cards (summary plus key figures) that expand to the full bullets; the most recent role starts open.
- **Projects** as image cards that open case studies in an accessible dialog: Problem, My role, What I did, Outcome.
- **Palette**: charcoal with a gold accent. Dark is the default; the theme toggle switches to a light version.
- **Type**: Fraunces (display serif) for the name and section titles, Geist for everything else.
- **Brand**: the "IM" monogram on a gold tile, used in the nav, footer, favicon, and link-preview card.
- **Motion**: a single entrance on the hero, then motion only where it explains something. UI transitions stay under about 300ms and reduced-motion preferences are respected.

### Hands-on pieces

Each interactive piece demonstrates something true from the resume, and the page reads complete without any of them.

| Where | What it does | What it stands for |
| --- | --- | --- |
| Hero | A robot arm picks up the photo badge, which can be dragged and swings | Robotics engineering |
| Weld cell | Type a name and a robot welds it, or draw on the plate | Robotic welding cells at Addictive Desert Designs |
| NASA project | Drive Hermes and find four survey markers (`/#drive-the-rover`) | Independent wheel control, electrical subsystem |
| PerkPulse project | Scripted walkthrough of the parser (`/#run-the-parser`) | Structured output, confidence, human review |
| How I work | One part goes from sketch to drawing to stress test to finished component | The four-stage process |
| Off the clock | A swim lane that ripples under the cursor | National junior swimming titles |

The two demo links open their demo directly, so they can be sent to someone as is. The rover and parser are labelled as simplified versions on the page.

3D uses three.js, loaded only after the page has settled (hero), when a section is near (weld cell), or when a dialog opens (rover). Scenes pause off screen, drop resolution on slow devices, and fall back to static content without WebGL.

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 plus design tokens and component classes in `app/globals.css`
- **3D**: three.js for the arm, weld cell, and rover; plain WebGL for the pool
- **Fonts**: Fraunces and Geist via `next/font/google`

## Project Structure

```
portfolio/
├── app/
│   ├── layout.tsx          # Root layout, fonts, metadata, theme boot script
│   ├── page.tsx            # Page assembly
│   ├── icon.tsx            # Generated monogram favicon
│   ├── opengraph-image.tsx # Generated link-preview card (uses the photo)
│   └── globals.css         # Tokens and shared component styles
├── components/
│   ├── Navigation.tsx      # Fixed nav with scroll spy and mobile menu
│   ├── Hero.tsx            # Hero, credibility strip
│   ├── HeroBadge.tsx       # Photo badge held by the robot arm
│   ├── WeldCell.tsx        # "Your turn at the controls"
│   ├── Section.tsx         # Shared section frame
│   ├── Experience.tsx      # Expandable experience cards
│   ├── Projects.tsx        # Project cards, case-study and demo dialogs
│   ├── DemoDialog.tsx      # Shared shell for the project demos
│   ├── RoverDrive.tsx      # Rover demo: controls and readouts
│   ├── ParserDemo.tsx      # PerkPulse parser walkthrough
│   ├── ProductPhilosophy.tsx  # "How I work"
│   ├── ProcessLine.tsx     # The part that travels through the four stages
│   ├── About.tsx           # About, what I'm looking for
│   ├── Pool.tsx            # Swim lane
│   ├── SkillsAndEducation.tsx # Education cards and skill groups
│   ├── Contact.tsx         # Contact card with copy button
│   ├── Footer.tsx          # Footer
│   ├── Logo.tsx            # "IM" monogram
│   ├── icons.tsx           # Inline SVG icons
│   ├── ThemeToggle.tsx     # Light/dark switch
│   ├── useTheme.ts         # Shared theme subscription
│   └── RichText.tsx        # **bold** markup for key figures in data strings
├── data/                   # All content: config, experience, projects, skills, education
├── lib/
│   ├── three/              # Stage, robot arm, tools, hero arm, weld cell, rover
│   ├── pool.ts             # Swim lane shader and swimmer
│   ├── part.ts             # Geometry for the "How I work" part
│   └── strokeFont.ts       # Single-stroke letters the robot can weld
├── types/
│   └── index.ts            # TypeScript types
└── public/
    ├── projects/           # Project card images
    └── resume/             # Resume PDF
```

## Getting Started

### Prerequisites

- Node.js 20.9+ and npm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd portfolio
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
npm run build
npm start
```

## Customization

### Updating Content

All content is stored in the `data/` folder as TypeScript files. To update:

1. **Personal Information**: Edit `data/config.ts`
2. **Experience**: Add/edit roles in `data/experience.ts`
3. **Projects**: Add/edit projects in `data/projects.ts`
4. **Skills**: Modify skill groups in `data/skills.ts`
5. **Education**: Update degrees in `data/education.ts`
6. **Experience cards** show `summary` and `highlights`; the full `bullets` appear when expanded
7. **Projects** each carry a `caseStudy` (problem, role, work, outcome), an optional `image` in `public/projects/`, and an optional hands-on `demo`
8. **Parser examples** live in `data/parserExamples.ts`

Wrap a phrase in `**double asterisks**` inside an experience or project bullet to emphasize it. Use it sparingly, on the one figure per bullet a reader should catch while skimming.

### Updating the Resume

Replace `public/resume/Ivan_Makarenko_Resume.pdf` in place. The filename is referenced by the Hero and Contact download links, so keeping it stable avoids broken links.

### Adding New Projects

To add a new project, simply add an object to the `projects` array in `data/projects.ts`:

```typescript
{
  id: 'new-project',
  title: 'Project Title',
  category: 'AI product',
  role: 'Your Role',
  context: 'Where and when',
  status: 'Live prototype',
  summary: 'One line for the card.',
  metrics: ['Headline figure', 'Second figure'],
  tags: ['Tag1', 'Tag2'],
  image: { src: '/projects/new-project.jpg', alt: 'What the image shows' }, // optional
  caseStudy: {
    problem: 'The problem in one sentence.',
    role: 'What you owned.',
    work: ['What you did, with **bold** for the key figure.'],
    outcome: ['The measurable result.'],
  },
  link: 'https://example.com', // optional
  linkText: 'Open live prototype',
}
```

Cards render in array order; the case study opens from the card.

## Deployment

This site can be deployed to any platform that supports Next.js:

- **Vercel** (recommended): `vercel deploy`
- **Netlify**: Connect your Git repository
- **Static Export**: `npm run build` generates static files

## License

This project is open source and available under the MIT License.

## Contact

Ivan Makarenko
- Email: ivan.makarenko2001@gmail.com
- LinkedIn: [linkedin.com/in/ivanmakarenko](https://www.linkedin.com/in/ivanmakarenko)
- Location: New York, NY
