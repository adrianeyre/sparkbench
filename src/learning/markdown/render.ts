/**
 * A small, safe Markdown renderer for learning content (#46, #57). It supports
 * what content needs and nothing more: paragraphs, `###` headings, bullet and
 * numbered lists, **bold**, *italic*, `code`, and display maths on its own
 * line between `$$ … $$`, which becomes MathML so screen readers can read it.
 *
 * Every piece of text is HTML-escaped; no raw HTML from the content gets
 * through, so the output is safe to insert.
 */

const ESCAPES: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ESCAPES[c]!);
}

function inline(text: string): string {
  // Split out code spans first so their contents are left alone.
  return text
    .split(/(`[^`]+`)/)
    .map((part) => {
      if (part.startsWith('`') && part.endsWith('`') && part.length > 1)
        return `<code>${escapeHtml(part.slice(1, -1))}</code>`;
      return escapeHtml(part)
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
    })
    .join('');
}

export interface RenderOptions {
  /** Heading level for `###` (default 3). */
  readonly headingLevel?: number;
  /**
   * Shows a number from the maths (written with a full stop, e.g. `1.8`) in
   * the reader's language, e.g. `1,8` in German (#122). Default: as written.
   */
  readonly formatNumber?: (text: string) => string;
}

export function renderMarkdown(markdown: string, options: RenderOptions = {}): string {
  const level = Math.min(6, Math.max(2, options.headingLevel ?? 3));
  const out: string[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flushParagraph = () => {
    if (paragraph.length > 0) out.push(`<p>${inline(paragraph.join(' '))}</p>`);
    paragraph = [];
  };
  const flushList = () => {
    if (list) {
      const tag = list.ordered ? 'ol' : 'ul';
      out.push(`<${tag}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${tag}>`);
    }
    list = null;
  };

  for (const raw of markdown.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim();
    const maths = /^\$\$(.+)\$\$$/.exec(line);
    const heading = /^###\s+(.+)$/.exec(line);
    const bullet = /^[-*]\s+(.+)$/.exec(line);
    const numbered = /^\d+\.\s+(.+)$/.exec(line);
    if (line === '' || line.startsWith('<!--')) {
      flushParagraph();
      flushList();
    } else if (maths) {
      flushParagraph();
      flushList();
      out.push(renderMaths(maths[1]!, options.formatNumber));
    } else if (heading) {
      flushParagraph();
      flushList();
      out.push(`<h${level}>${inline(heading[1]!)}</h${level}>`);
    } else if (bullet || numbered) {
      flushParagraph();
      const ordered = numbered !== null;
      if (list && list.ordered !== ordered) flushList();
      list ??= { ordered, items: [] };
      list.items.push((bullet ?? numbered)![1]!);
    } else {
      flushList();
      paragraph.push(line);
    }
  }
  flushParagraph();
  flushList();
  return out.join('\n');
}

// ---- maths -------------------------------------------------------------------

type Token =
  | { readonly type: 'number'; readonly text: string }
  /** A live value from a template (#96), e.g. `⟦6.30 mV⟧`: a number and its unit. */
  | { readonly type: 'value'; readonly text: string }
  | { readonly type: 'name'; readonly text: string; readonly sub?: string }
  | { readonly type: 'op'; readonly text: string };

const OPERATORS: Readonly<Record<string, string>> = {
  '=': '=',
  '+': '+',
  '-': '−',
  '−': '−',
  '×': '×',
  '*': '×',
  '·': '·',
  '≈': '≈',
};

function tokenise(source: string): Token[] {
  const tokens: Token[] = [];
  // Names may be Latin or Greek letters (τ for a time constant), with an optional `_sub`.
  const pattern =
    /\s*(?:⟦([^⟧]*)⟧|(\d+(?:\.\d+)?)|([A-Za-zΩµα-ω]+)(?:_([A-Za-z0-9]+))?|([=+\-−×*·≈/^()]))/y;
  let index = 0;
  while (index < source.length) {
    if (/^\s*$/.test(source.slice(index))) break;
    pattern.lastIndex = index;
    const m = pattern.exec(source);
    if (!m) throw new Error(`Can't read maths at "${source.slice(index)}"`);
    index = pattern.lastIndex;
    if (m[1] !== undefined) tokens.push({ type: 'value', text: m[1].trim() });
    else if (m[2] !== undefined) tokens.push({ type: 'number', text: m[2] });
    else if (m[3] !== undefined)
      tokens.push({ type: 'name', text: m[3], ...(m[4] && { sub: m[4] }) });
    else tokens.push({ type: 'op', text: m[5]! });
  }
  return tokens;
}

/**
 * Parses `I = V / R`, `P = I^2 × R`, `V_R = 9 - 1.8` into MathML:
 * expression = term (op term)*; term = product ('/' product)*;
 * product = power+; power = atom ('^' atom)?; atom = number | name | '(' expression ')'.
 */
function parseMaths(tokens: readonly Token[], formatNumber: (text: string) => string): string {
  let i = 0;
  const peek = () => tokens[i];
  const atom = (): string => {
    const t = tokens[i++];
    if (!t) throw new Error('Maths ends too soon');
    if (t.type === 'number') return `<mn>${escapeHtml(formatNumber(t.text))}</mn>`;
    if (t.type === 'value') return liveValue(t.text);
    if (t.type === 'name') {
      const name = `<mi>${escapeHtml(t.text)}</mi>`;
      return t.sub ? `<msub>${name}<mi>${escapeHtml(t.sub)}</mi></msub>` : name;
    }
    if (t.text === '(') {
      const inner = expression();
      if (tokens[i++]?.text !== ')') throw new Error('Missing )');
      return `<mrow><mo>(</mo>${inner}<mo>)</mo></mrow>`;
    }
    throw new Error(`Unexpected "${t.text}"`);
  };
  const power = (): string => {
    const base = atom();
    if (peek()?.text !== '^') return base;
    i += 1;
    return `<msup>${base}${atom()}</msup>`;
  };
  const startsAtom = (t: Token | undefined) =>
    t !== undefined && (t.type !== 'op' || t.text === '(');
  const product = (): string => {
    const parts = [power()];
    while (startsAtom(peek())) parts.push(power());
    return parts.length === 1 ? parts[0]! : `<mrow>${parts.join('')}</mrow>`;
  };
  const term = (): string => {
    let left = product();
    while (peek()?.text === '/') {
      i += 1;
      left = `<mfrac>${left}${product()}</mfrac>`;
    }
    return left;
  };
  const expression = (): string => {
    const parts = [term()];
    for (let t = peek(); t?.type === 'op' && OPERATORS[t.text] !== undefined; t = peek()) {
      i += 1;
      parts.push(`<mo>${OPERATORS[t.text]}</mo>`, term());
    }
    return parts.join('');
  };
  const result = expression();
  if (i < tokens.length) throw new Error(`Unexpected "${tokens[i]!.text}"`);
  return result;
}

/**
 * A live value: the number as `<mn>` and its unit as upright text, grouped so
 * a screen reader reads "6.30 V" together. A value still waiting for a Run
 * (`?`) is an identifier.
 */
function liveValue(text: string): string {
  const m = /^(-?[\d.]+)(?:\s+(\S+))?$/.exec(text);
  if (!m) return `<mrow class="live"><mi>${escapeHtml(text)}</mi></mrow>`;
  const unit = m[2]
    ? `<mspace width="0.2em"></mspace><mi mathvariant="normal">${escapeHtml(m[2])}</mi>`
    : '';
  return `<mrow class="live"><mn>${escapeHtml(m[1]!)}</mn>${unit}</mrow>`;
}

/** One display equation as MathML. Unreadable maths is shown as escaped text instead. */
export function renderMaths(
  source: string,
  formatNumber: (text: string) => string = (text) => text,
): string {
  try {
    return `<math display="block"><mrow>${parseMaths(tokenise(source.trim()), formatNumber)}</mrow></math>`;
  } catch {
    return `<p><code>${escapeHtml(source.trim())}</code></p>`;
  }
}
