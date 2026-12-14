/**
 * The footer's documents (ADR-0039): the policies, written in Markdown per
 * language in ./legal, and the changelog, CHANGELOG.md at the repository's
 * root, which each release writes (ADR-0040). Each is its own lazy chunk.
 */
import { m } from '../../paraglide/messages.js';

export type FooterDocumentName = 'privacy' | 'terms' | 'cookies' | 'accessibility' | 'changelog';

/** The policies, in the order the footer (and the Help menu, ADR-0116) lists them. */
export const POLICIES: readonly {
  name: Exclude<FooterDocumentName, 'changelog'>;
  label: () => string;
}[] = [
  { name: 'privacy', label: m['footer.privacy'] },
  { name: 'terms', label: m['footer.terms'] },
  { name: 'cookies', label: m['footer.cookies'] },
  { name: 'accessibility', label: m['footer.accessibility'] },
];

/** Each document's dialog title. */
export const DOCUMENT_TITLES: Record<FooterDocumentName, () => string> = {
  privacy: m['footer.privacy'],
  terms: m['footer.terms'],
  cookies: m['footer.cookies'],
  accessibility: m['footer.accessibilityTitle'],
  changelog: m['footer.changelog'],
};

const policies = import.meta.glob<string>('./legal/*.md', { query: '?raw', import: 'default' });

/** The document's Markdown, in `locale` where there is a translation, else in English. */
export async function loadDocument(name: FooterDocumentName, locale: string): Promise<string> {
  if (name === 'changelog') {
    const { default: text } = await import('../../../CHANGELOG.md?raw');
    return text;
  }
  const load = policies[`./legal/${name}.${locale}.md`] ?? policies[`./legal/${name}.en.md`];
  if (!load) throw new Error(`No ${name} document`);
  return load();
}
