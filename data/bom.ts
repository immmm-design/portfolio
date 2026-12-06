import { BomItem } from '@/types';

// The hero's parts list. Each row's quantity is a real figure from the
// resume, and its ref links to the entry that backs it up. Section
// entries show the matching item balloons via itemsFor().
export const bom: BomItem[] = [
  {
    item: 1,
    qty: '10',
    description: 'Automated factories evaluated on site in China',
    ref: { label: 'SourceOne', href: '#exp-sourceone' },
  },
  {
    item: 2,
    qty: '3',
    description: 'U.S. customer programs, including Toyota USA',
    ref: { label: 'SourceOne', href: '#exp-sourceone' },
  },
  {
    item: 3,
    qty: '20+',
    description: 'Consulting clients on retainer',
    ref: { label: 'Independent consulting', href: '#exp-freelance' },
  },
  {
    item: 4,
    qty: '1',
    description: 'LLM app built solo and deployed',
    ref: { label: 'PerkPulse AI', href: '#project-perkpulse' },
  },
  {
    item: 5,
    qty: '1',
    description: 'U.S. provisional patent application filed',
    ref: { label: 'FoldRide Pro', href: '#project-foldride' },
  },
  {
    item: 6,
    qty: '4',
    description: 'Teammates I led on the NASA-mentored rover',
    ref: { label: 'NASA Psyche rover', href: '#project-nasa-psyche' },
  },
];

export function itemsFor(href: string): number[] {
  return bom.filter((row) => row.ref.href === href).map((row) => row.item);
}
