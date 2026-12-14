/**
 * Vite plugin: each compiled Paraglide message keeps only its English text (#214, ADR-0085).
 *
 * Paraglide compiles every message into a function with one branch per locale, so every
 * locale's text lands in whichever chunk uses the message, the entry included. This
 * transform drops the other locales' branches and asks `src/ui/locale-messages.ts` for
 * the active locale's text instead. That module loads `messages/<locale>.json` as a lazy
 * chunk when the language is chosen, and English answers until it has arrived.
 *
 * The `m['…']()` API is unchanged for callers.
 */
import { resolve, sep } from 'node:path';
import type { Plugin } from 'vite';

/** One locale branch, as Paraglide 3 emits it: `if (locale === "de") return /** … *\/ (…)`. */
const BRANCH = /^\s*if \(locale === "[A-Za-z-]+"\) return .*$\n?/gm;
/** The message function's head: `((inputs = {}, options = {}) =>` or `((i, options = {}) =>`. */
const HEAD = /\(\((\w+)(?: = \{\})?, options = \{\}\) => \{\n/;
/** The message's key: `export { name as "run.run" }`, or `export const name =` for a key that is an identifier. */
const EXPORT = /export \{ [\w$]+ as ("(?:[^"\\]|\\.)*") \}|^export const (\w+) = /m;
/** The fallback: the last `return` of the function, the base locale's text. */
const FALLBACK = /^(\s*)return \/\*\* @type \{LocalizedString\} \*\/ \(/m;

/**
 * Rewrites one compiled message module so only the base locale's text stays in it.
 * Throws if the module isn't shaped as expected, so a Paraglide upgrade that changes
 * the output fails the build instead of silently shipping every locale again.
 */
export function splitMessageModule(code: string, baseLocale: string, registry: string): string {
  const head = HEAD.exec(code);
  const key = EXPORT.exec(code);
  if (!head || !key || !FALLBACK.test(code)) {
    throw new Error('sparkbench-locale-split: unexpected Paraglide message module shape');
  }
  const inputs = head[1]!;
  const name = key[1] ?? JSON.stringify(key[2]);
  const stripped = code.replace(BRANCH, '');
  if (stripped.includes('locale ===')) {
    throw new Error(`sparkbench-locale-split: a locale branch of ${name} was not recognised`);
  }
  const lookup =
    `if (locale !== ${JSON.stringify(baseLocale)}) {` +
    ` const translated = __localeMessage(locale, ${name});` +
    ` if (translated !== undefined) return /** @type {LocalizedString} */ (translated(${inputs})); }\n`;
  return (
    `import { localeMessage as __localeMessage } from ${JSON.stringify(registry)};\n` +
    stripped.replace(FALLBACK, (match, indent: string) => `${indent}${lookup}${match}`)
  );
}

export function localeSplitPlugin(root: string, baseLocale = 'en'): Plugin {
  const messagesDir = resolve(root, 'src/paraglide/messages') + sep;
  const registry = resolve(root, 'src/ui/locale-messages.ts');
  return {
    name: 'sparkbench-locale-split',
    transform(code, id) {
      const file = id.split('?')[0]!;
      if (!file.startsWith(messagesDir) || !file.endsWith('.js')) return null;
      if (file.endsWith(`${sep}_index.js`)) return null;
      return { code: splitMessageModule(code, baseLocale, registry), map: null };
    },
  };
}
