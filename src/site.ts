/**
 * What search engines and social networks are told about Sparkbench
 * (ADR-0039): its address, and each page's title and description. The build
 * writes them into each page's HTML (scripts/seo.ts); the app keeps the
 * document title in step as you move between sections (src/ui/page-title.ts).
 *
 * Search engines read English; the app itself follows the reader's language.
 */
export const SITE = {
  name: 'Sparkbench',
  host: 'sparkbench.adrianeyre.co.uk',
  url: 'https://sparkbench.adrianeyre.co.uk',
  repository: 'https://github.com/adrianeyre/sparkbench',
  author: 'Adrian Eyre',
  /** The site-wide strapline (the home page's own title). */
  tagline: '3D Electronics Simulator in Your Browser',
  description:
    'Build circuits on a realistic 3D breadboard, run them, and measure them with a multimeter and oscilloscope. Free missions, lessons and quizzes teach electronics as you go. Works offline.',
  /** The interface languages, as in `project.inlang/settings.json` (ADR-0051). */
  languages: [
    'en',
    'cy',
    'da',
    'de',
    'es',
    'fr',
    'id',
    'it',
    'nb',
    'nl',
    'pl',
    'pt-BR',
    'sv',
    'tr',
  ],
  locale: 'en_GB',
  alternateLocales: [
    'cy_GB',
    'da_DK',
    'de_DE',
    'es_ES',
    'fr_FR',
    'id_ID',
    'it_IT',
    'nb_NO',
    'nl_NL',
    'pl_PL',
    'pt_BR',
    'sv_SE',
    'tr_TR',
  ],
  ogImage: {
    path: '/og-image.png',
    width: 1200,
    height: 630,
    alt: 'Sparkbench: build, simulate and learn electronics in 3D, free in your browser.',
  },
} as const;

export interface PageMeta {
  /** The path the page is served at. */
  readonly path: string;
  /** The file GitHub Pages serves for it (its pretty-URL rule maps /lessons to lessons.html). */
  readonly file: string;
  readonly title: string;
  readonly description: string;
  /** Kept out of search results (the Embed view only appears inside other sites). */
  readonly noindex?: boolean;
}

/** Every page the site serves, in the order the sitemap lists them. */
export const PAGES: readonly PageMeta[] = [
  {
    path: '/',
    file: 'index.html',
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
  },
  {
    path: '/missions',
    file: 'missions.html',
    title: `Electronics Missions — ${SITE.name}`,
    description:
      'Step-by-step electronics missions: build real circuits on a 3D breadboard, from your first LED to timers and logic, with checks at every step.',
  },
  {
    path: '/lessons',
    file: 'lessons.html',
    title: `Electronics Lessons — ${SITE.name}`,
    description:
      "Short, interactive electronics lessons on Ohm's law, resistors, capacitors, diodes, transistors and more, with live circuits you can try.",
  },
  {
    path: '/quiz',
    file: 'quiz.html',
    title: `Electronics Quizzes — ${SITE.name}`,
    description:
      'Test your electronics: resistor colour codes, predicting outputs, finding parts and spotting faults, with instant feedback and an exam mode.',
  },
  {
    path: '/library',
    file: 'library.html',
    title: `Component Library — ${SITE.name}`,
    description:
      'Datasheets, pinouts and comparisons for every Sparkbench component, with a resistor colour-band decoder. Place any part straight onto the bench.',
  },
  {
    path: '/settings',
    file: 'settings.html',
    title: `Settings — ${SITE.name}`,
    description:
      'Sparkbench settings: sound, reduced motion, theme, quality level, component tolerances, language, keyboard shortcuts and resetting your progress.',
    // Nothing to find here: kept out of search results, like the Embed view.
    noindex: true,
  },
  {
    path: '/embed',
    file: 'embed.html',
    title: `${SITE.name} — Embedded Circuit`,
    description: 'An interactive Sparkbench circuit, embedded from sparkbench.adrianeyre.co.uk.',
    noindex: true,
  },
];

/** The absolute address of a path on the site. */
export function absoluteUrl(path: string): string {
  return `${SITE.url}${path}`;
}
