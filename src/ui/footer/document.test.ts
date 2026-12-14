import { describe, expect, it } from 'vitest';
import { renderDocument } from './document';

const render = (source: string) => renderDocument(source, { newTabHint: ', opens in a new tab' });

describe("the footer's documents (ADR-0039)", () => {
  it('drops the title, which the dialog shows, and puts headings under the dialog’s h2', () => {
    expect(render('# Privacy Policy\n\n## Who we are\n\nText.\n\n### More')).toBe(
      '<h3>Who we are</h3>\n<p>Text.</p>\n<h4>More</h4>',
    );
  });

  it("keeps a release's heading even when it comes first", () => {
    expect(render('# [2.0.0](https://x.test/c) (2026-12-08)')).toContain('<h3><a href=');
  });

  it('escapes every piece of text, so the HTML is safe to insert', () => {
    const html = render('## <script>alert(1)</script>\n\n<img src=x onerror=alert(1)> & "q"');
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('&amp; &quot;q&quot;');
  });

  it('opens web links in a new tab, saying so to screen readers, and refuses unsafe addresses', () => {
    expect(render('[GitHub](https://github.com/x)')).toBe(
      '<p><a href="https://github.com/x" target="_blank" rel="noopener noreferrer">GitHub<span class="visually-hidden">, opens in a new tab</span></a></p>',
    );
    expect(render('[x](javascript:alert(1))')).not.toContain('<a');
    expect(render('[x](data:text/html,hi)')).not.toContain('<a');
    expect(render('[x](//evil.test)')).not.toContain('<a');
  });

  it('formats bold, italics and code, leaving code untouched', () => {
    expect(render('**bold** _it_ `a **b** <c>`')).toBe(
      '<p><strong>bold</strong> <em>it</em> <code>a **b** &lt;c&gt;</code></p>',
    );
  });

  it('renders the changelog semantic-release writes', () => {
    const html = render(
      [
        '# Changelog',
        '',
        '## [1.1.0](https://github.com/o/r/compare/v1.0.0...v1.1.0) (2026-12-08)',
        '',
        '### Features',
        '',
        '* **footer:** a version link ([abc1234](https://github.com/o/r/commit/abc1234))',
        '* plain',
      ].join('\n'),
    );
    expect(html).toContain('<h3><a href="https://github.com/o/r/compare/v1.0.0...v1.1.0"');
    expect(html).toContain('<h4>Features</h4>');
    expect(html).toContain('<li><strong>footer:</strong> a version link (<a href=');
    expect(html.match(/<li>/g)).toHaveLength(2);
  });

  it('renders tables with column and row headers', () => {
    const html = render('| Name | Type |\n| --- | --- |\n| `a` | Local |\n| `b` | Cache |');
    expect(html).toContain('<th scope="col">Name</th>');
    expect(html).toContain('<th scope="row"><code>a</code></th><td>Local</td>');
    expect(html.match(/<tr>/g)).toHaveLength(3);
  });

  it('renders numbered lists, rules and wrapped list items', () => {
    expect(render('1. one\n2. two\n   more\n\n---')).toBe(
      '<ol><li>one</li><li>two more</li></ol>\n<hr />',
    );
  });
});
