export interface PlatformItem {
  name: string;
  slug: string;
  emoji: string;
  category: string;
  group: 'developer' | 'learning' | 'entertainment' | 'culture';
  description: string;
  highlights: string[];
  href: string;
  featured?: boolean;
}

/**
 * Centralized configuration for DevelopersLab101.
 * To separate DevelopersLab101 into its own standalone domain/repo in the future:
 * 1. Set `basePath` to `'/'` and `canonicalUrl` to your new domain (e.g. 'https://developerslab101.com/').
 * 2. Set `creatorUrl` to `'https://sayandeepmajumdar.github.io/'`.
 * 3. Set `platformOrigin` to `'https://sayandeepmajumdar.github.io'` if platforms remain on the main site,
 *    or keep `''` if the platform directories are moved alongside DevelopersLab101.
 */
export const DEVELOPERSLAB_CONFIG = {
  brandName: 'DevelopersLab101',
  shortName: 'DevLab101',
  tagline: 'Independent Web Platforms, Developer Tools & Interactive Learning',
  description:
    'DevelopersLab101 is the central hub for all platforms built by Sayandeep Majumdar — developer utilities, math engines, DSA labs, browser games, and culinary archives.',
  basePath: '/developerslab101/',
  canonicalUrl: 'https://sayandeepmajumdar.github.io/developerslab101/',
  platformOrigin: '',
  creatorName: 'Sayandeep Majumdar',
  creatorHandle: 'sayandeep.dev',
  creatorUrl: '/',
  githubUrl: 'https://github.com/sayandeepmajumdar',
  email: 'sayandeepmajumdar.official@gmail.com',
};

export function resolvePlatformUrl(path: string): string {
  return `${DEVELOPERSLAB_CONFIG.platformOrigin}${path}`;
}

export const platforms: PlatformItem[] = [
  {
    name: 'Toolzy',
    slug: 'tools',
    emoji: '🛠️',
    category: 'Developer Tools',
    group: 'developer',
    description:
      'Privacy-focused developer utilities, code formatters, security calculators, diagram builders, and encoding suite.',
    highlights: ['60+ Utilities', '100% Client-Side', 'Browser Extension'],
    href: resolvePlatformUrl('/tools/'),
    featured: true,
  },
  {
    name: 'Mathlify',
    slug: 'mathlify',
    emoji: '⚡',
    category: 'Calculators & Math',
    group: 'developer',
    description:
      '35+ interactive financial, health, scientific, and everyday calculators with instant computation.',
    highlights: ['35+ Calculators', 'Instant Compute', 'Zero Tracking'],
    href: resolvePlatformUrl('/mathlify/'),
    featured: true,
  },
  {
    name: 'Kernel Lab',
    slug: 'kernel-lab',
    emoji: '🧪',
    category: 'DSA & Algorithms',
    group: 'learning',
    description:
      'Interactive Data Structures & Algorithms learning lab with step-by-step logic inspection, state tracking, and prediction mode.',
    highlights: ['Step-by-Step', 'State Inspector', 'Predict Mode'],
    href: resolvePlatformUrl('/kernel-lab/'),
    featured: true,
  },
  {
    name: 'Brain Amaze',
    slug: 'games',
    emoji: '🧠',
    category: 'Brain Games Hub',
    group: 'entertainment',
    description:
      '12 playable brain games covering memory, logic, math, word scramble, speed reflexes, and spatial puzzles.',
    highlights: ['12 Brain Games', 'Daily Challenge', 'Local XP & Streaks'],
    href: resolvePlatformUrl('/games/'),
    featured: true,
  },
  {
    name: 'Rasoi',
    slug: 'rasoi',
    emoji: '🍛',
    category: 'Culinary Recipes',
    group: 'culture',
    description:
      'Curated traditional Indian culinary recipes with portion scaling, nutrition calculations, pantry search, and dietary filters.',
    highlights: ['Portion Scaler', 'Pantry Search', 'Nutrition Info'],
    href: resolvePlatformUrl('/rasoi/'),
    featured: false,
  },
];
