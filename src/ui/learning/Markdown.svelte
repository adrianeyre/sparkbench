<!--
  Learning content Markdown (#46). `renderMarkdown` escapes every piece of
  text and emits only a fixed set of tags (and MathML for maths), so the HTML
  is safe to insert.
-->
<script lang="ts">
  import { renderMarkdown } from '../../learning/markdown/render';
  import { currentLocale } from '../i18n';
  import { formatDecimalText } from '../number-format';

  interface Props {
    source: string;
    /** Heading level for `###` in the source. */
    headingLevel?: number;
  }
  let { source, headingLevel = 3 }: Props = $props();
  // Numbers in maths follow the reader's language (#122); re-renders on a language switch.
  const html = $derived.by(() => {
    const locale = currentLocale();
    return renderMarkdown(source, {
      headingLevel,
      formatNumber: (text) => formatDecimalText(text, locale),
    });
  });
</script>

<div class="markdown">
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- escaped by renderMarkdown -->
  {@html html}
</div>

<style>
  .markdown :global(p) {
    margin: 0 0 var(--space-2);
  }

  .markdown :global(ul),
  .markdown :global(ol) {
    margin: 0 0 var(--space-2);
    padding-left: 1.25rem;
  }

  .markdown :global(math) {
    margin: var(--space-2) 0 var(--space-3);
    font-size: 1.15em;
  }

  .markdown :global(code) {
    font-family: var(--font-mono);
    font-size: 0.95em;
  }
</style>
