/**
 * Counts read from `content/`, so the specs don't hard-code numbers that change
 * every time a Template is added.
 */
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const CONTENT = resolve(import.meta.dirname, '../../content');

/** How many Templates the picker lists: one per folder in content/templates. */
export const TEMPLATE_COUNT = readdirSync(resolve(CONTENT, 'templates'), {
  withFileTypes: true,
}).filter((entry) => entry.isDirectory()).length;
