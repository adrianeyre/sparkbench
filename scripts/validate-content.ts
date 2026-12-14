/**
 * `pnpm content:check`: validates every learning content item (#46) and exits
 * non-zero on any error. CI runs it on every pull request.
 */
import { runnerImport } from 'vite';
import type * as ValidateModule from '../src/learning/content/validate.ts';
import type * as ModelModule from '../src/model/definitions/index.ts';
import { readContent } from './content-files.ts';

type Validate = typeof ValidateModule;
type Model = typeof ModelModule;

const root = process.cwd();
// The validator lives in src/ and is written for the bundler, so load it through Vite.
const config = { configFile: false as const, root, logLevel: 'error' as const };
const [{ module: validate }, { module: model }] = await Promise.all([
  runnerImport<Validate>('/src/learning/content/validate.ts', config),
  runnerImport<Model>('/src/model/definitions/index.ts', config),
]);

const items = readContent(root);
const errors = validate.validateContent(items, { definitions: model.builtInDefinitions });

if (errors.length > 0) {
  console.error(`Content validation failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`  ✗ ${error}`);
  process.exit(1);
}
console.log(`Content OK: ${items.length} items.`);
