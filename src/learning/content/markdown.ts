/**
 * Learning content words live in per-language Markdown (ADR-0018). A file is a
 * list of sections, each starting with a level-2 heading that names what it is
 * for, in lower case:
 *
 * ```md
 * ## title
 * Light an LED
 *
 * ## step:add-resistor
 * Put a resistor between the + rail and the LED.
 *
 * ## hint:too-bright
 * Try a bigger resistor.
 * ```
 *
 * `title`, `summary` and the like are fixed keys; `step:<id>`, `tip:<id>`,
 * `hint:<reason>`, `deeper:<id>` refer to ids in the item's JSON. Text before the first section
 * is ignored (use it for notes to translators).
 *
 * No imports: the Vite content-index plugin and the validation script use this too.
 */

/** Section key → its Markdown body (trimmed), in file order. */
export type Sections = Readonly<Record<string, string>>;

/** `title`, `summary`, `step:add-resistor`, `hint:too-bright` … */
export const SECTION_HEADING = /^## ([a-z]+(?::[a-z0-9]+(?:-[a-z0-9]+)*)?)\s*$/;

export interface ParsedMarkdown {
  readonly sections: Sections;
  /** Level-2 headings that are not valid section keys, and duplicated keys. */
  readonly problems: readonly string[];
}

export function parseSections(markdown: string): ParsedMarkdown {
  const sections: Record<string, string> = {};
  const problems: string[] = [];
  let current: string | null = null;
  let lines: string[] = [];
  const close = () => {
    if (current !== null) sections[current] = lines.join('\n').trim();
  };
  for (const line of markdown.replace(/\r\n?/g, '\n').split('\n')) {
    if (line.startsWith('## ')) {
      const match = SECTION_HEADING.exec(line);
      close();
      lines = [];
      if (!match) {
        problems.push(`not a section key: "${line}"`);
        current = null;
        continue;
      }
      current = match[1]!;
      if (current in sections) problems.push(`duplicate section "${current}"`);
      continue;
    }
    if (current !== null) lines.push(line);
  }
  close();
  return { sections, problems };
}

/**
 * Sections for a language, falling back to English for any section the
 * translation is missing. `onMissing` is told about each fallback.
 */
export function withFallback(
  english: Sections,
  translated: Sections | undefined,
  onMissing?: (key: string) => void,
): Sections {
  if (!translated) return english;
  const out: Record<string, string> = {};
  for (const [key, text] of Object.entries(english)) {
    const own = translated[key];
    if (own === undefined || own === '') {
      onMissing?.(key);
      out[key] = text;
    } else {
      out[key] = own;
    }
  }
  return out;
}
