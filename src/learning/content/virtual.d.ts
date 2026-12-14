declare module 'virtual:sparkbench-content' {
  import type { IndexEntry } from './types';

  /** Every content item's index entry, built from `content/` by scripts/content-plugin.ts. */
  const index: readonly IndexEntry[];
  export default index;
  /** Each translated language's titles and summaries, loaded on demand (#214). */
  export const languages: Readonly<
    Record<string, () => Promise<{ default: Readonly<Record<string, readonly [string, string]>> }>>
  >;
}
