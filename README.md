# Ivan Makarenko - Portfolio Website

Portfolio site for Ivan Makarenko, a robotics engineer turned technical product manager. Built with Next.js, TypeScript, and Tailwind CSS.

## Design

The site borrows the visual language of a released engineering drawing, the documents Ivan works with every day:

- **Hero as a drawing sheet**: a sheet border with zone references, a **parts list** whose quantities are real figures from the resume (each row links to the entry that backs it), and a **title block** with role, focus, base, education, languages, and availability.
- **Item balloons**: the circled numbers on experience and project entries match their parts-list rows.
- **Palette**: light mode is a plotted sheet on drafting film (graphite on cool paper); dark mode is a CAD model-space viewport. Red is reserved for redline marks: availability, active navigation, focus, and hover.
- **Type**: Archivo for headings and body (its width axis gives the condensed display cuts) and B612, drawn for Airbus cockpit displays, for drawing annotations.
- **Motion**: one load sequence, where the sheet frame draws in and the parts list fills. Nothing else animates, and reduced-motion preferences are respected.

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 plus design tokens and component classes in `app/globals.css`
- **Fonts**: Archivo and B612 via `next/font/google`

## Project Structure

```
portfolio/
├── app/
│   ├── layout.tsx          # Root layout, fonts, metadata, theme boot script
│   ├── page.tsx            # Page assembly
│   ├── icon.tsx            # Generated monogram favicon
│   ├── opengraph-image.tsx # Generated link-preview card
│   └── globals.css         # Tokens and drawing-set component styles
├── components/
│   ├── Navigation.tsx      # Fixed nav with scroll spy
│   ├── Hero.tsx            # Drawing sheet: name, parts list, title block
│   ├── Section.tsx         # Shared layout: sticky heading column + content
│   ├── Experience.tsx      # Experience entries
│   ├── Projects.tsx        # Project entries and "Also built"
│   ├── ProductPhilosophy.tsx  # "How I work" process flow
│   ├── About.tsx           # About
│   ├── SkillsAndEducation.tsx # Skills and Education sections
│   ├── Contact.tsx         # Contact details with copy buttons
│   ├── Footer.tsx          # Footer with last-revised month
│   ├── BackToTop.tsx       # Back-to-top link
│   ├── ThemeToggle.tsx     # Light/dark switch
│   ├── useTheme.ts         # Shared theme subscription
│   └── RichText.tsx        # **bold** markup for key figures in data strings
├── data/
│   ├── config.ts           # Site configuration
│   ├── bom.ts              # Hero parts list (and item balloons)
│   ├── experience.ts       # Experience data
│   ├── projects.ts         # Projects data
│   ├── skills.ts           # Skills data
│   └── education.ts        # Education data
├── types/
│   └── index.ts            # TypeScript types
└── public/
    └── resume/             # Resume PDF location
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm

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
6. **Parts list**: Edit the hero's figures in `data/bom.ts`. Each row's `ref.href` must match an entry id (`#exp-<id>` or `#project-<id>`), which is also how entries get their item balloons

Wrap a phrase in `**double asterisks**` inside an experience or project bullet to emphasize it. Use it sparingly, on the one figure per bullet a reader should catch while skimming.

### Updating the Resume

Replace `public/resume/Ivan_Makarenko_Resume.pdf` in place. The filename is referenced by the Hero and Contact download links, so keeping it stable avoids broken links.

### Adding New Projects

To add a new project, simply add an object to the `projects` array in `data/projects.ts`:

```typescript
{
  id: 'new-project',
  title: 'Project Title',
  role: 'Your Role',
  context: 'Context/Organization',
  tags: ['Tag1', 'Tag2'],
  description: [
    'Description point 1',
    'Description point 2',
  ],
  link: 'https://example.com',
  linkText: 'View Project',
}
```

The site automatically sorts and displays the new project.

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
