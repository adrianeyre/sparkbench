/** Compiles `messages/*.json` into `src/paraglide` without starting Vite. */
import { compile } from '@inlang/paraglide-js';
import { paraglideOptions } from './paraglide-options.ts';
import { syncLocales } from './sync-locales.ts';

syncLocales(process.cwd());
await compile(paraglideOptions);
