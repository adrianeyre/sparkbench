/**
 * Path-based section routing (`/`, `/missions`, `/lessons`, `/quiz`, `/library`, `/settings`). The URL
 * fragment (`#c=…` share links) is always carried across navigations.
 */
export type Section = 'bench' | 'missions' | 'lessons' | 'quiz' | 'library' | 'settings';

export const SECTIONS: readonly Section[] = [
  'bench',
  'missions',
  'lessons',
  'quiz',
  'library',
  'settings',
];

const PATHS: Record<Section, string> = {
  bench: '/',
  missions: '/missions',
  lessons: '/lessons',
  quiz: '/quiz',
  library: '/library',
  settings: '/settings',
};

export function pathFor(section: Section): string {
  return PATHS[section];
}

export function sectionFor(pathname: string): Section {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return (
    (Object.entries(PATHS).find(([, p]) => p === clean)?.[0] as Section | undefined) ?? 'bench'
  );
}

/**
 * GitHub Pages serves 404.html for deep links such as /lessons; it redirects
 * to /?route=/lessons. Put the path back without reloading, keeping the fragment.
 */
function restoreRoute(): void {
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- read once at start-up, never rendered
  const params = new URLSearchParams(window.location.search);
  const route = params.get('route');
  if (route === null) return;
  params.delete('route');
  const section = sectionFor(route);
  const query = params.toString();
  window.history.replaceState(
    window.history.state,
    '',
    `${pathFor(section)}${query ? `?${query}` : ''}${window.location.hash}`,
  );
}

class Router {
  section = $state<Section>('bench');

  constructor() {
    if (typeof window === 'undefined') return;
    restoreRoute();
    this.section = sectionFor(window.location.pathname);
    window.addEventListener('popstate', () => {
      this.section = sectionFor(window.location.pathname);
    });
  }

  /** Link href for a section, keeping the current fragment and query. */
  href(section: Section): string {
    if (typeof window === 'undefined') return pathFor(section);
    return `${pathFor(section)}${window.location.search}${window.location.hash}`;
  }

  go(section: Section): void {
    if (section === this.section) return;
    window.history.pushState({}, '', this.href(section));
    this.section = section;
  }
}

export const router = new Router();
