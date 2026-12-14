/**
 * Keeps `project.inlang/settings.json` locales in step with the files in
 * `messages/`, so adding `messages/xx.json` adds a locale with no code change.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function syncLocales(root: string): string[] {
  const messagesDir = resolve(root, 'messages');
  const settingsPath = resolve(root, 'project.inlang/settings.json');
  const settings = JSON.parse(readFileSync(settingsPath, 'utf8')) as {
    baseLocale: string;
    locales: string[];
  };
  const found = readdirSync(messagesDir)
    .filter((f) => /^[a-z]{2,3}(-[A-Za-z0-9]+)*\.json$/.test(f))
    .map((f) => f.replace(/\.json$/, ''));
  const locales = [settings.baseLocale, ...found.filter((l) => l !== settings.baseLocale).sort()];
  if (JSON.stringify(locales) !== JSON.stringify(settings.locales)) {
    settings.locales = locales;
    writeFileSync(settingsPath, `${JSON.stringify(settings, null, 2)}\n`);
  }
  return locales;
}
