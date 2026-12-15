<!--
  One of the footer's documents, loaded when its dialog first opens so none of
  them adds to the first download (ADR-0039). Policies come in the reader's
  language (falling back to English); the changelog is CHANGELOG.md, which
  each release writes (ADR-0040).
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import { currentLocale } from '../i18n';
  import { renderDocument } from './document';
  import { loadDocument, type FooterDocumentName } from './documents';

  interface Props {
    name: FooterDocumentName;
  }
  let { name }: Props = $props();

  const source = $derived(loadDocument(name, currentLocale()));
</script>

{#await source}
  <LoadingIndicator title={m['loading.page']()} />
{:then text}
  <div class="document">
    <!-- eslint-disable-next-line svelte/no-at-html-tags -- escaped by renderDocument -->
    {@html renderDocument(text, { newTabHint: m['footer.newTab']() })}
  </div>
{:catch}
  <p role="alert">{m['learning.loadFailed']()}</p>
{/await}

<style>
  .document {
    max-width: 68ch;
  }

  .document :global(h3) {
    margin: var(--space-5) 0 var(--space-2);
    font-size: var(--font-size-lg);
    font-weight: 650;
  }

  .document :global(h4) {
    margin: var(--space-4) 0 var(--space-2);
    font-size: var(--font-size-md);
    font-weight: 650;
  }

  .document :global(h3:first-child),
  .document :global(h4:first-child),
  .document :global(p:first-child) {
    margin-top: 0;
  }

  .document :global(p),
  .document :global(ul),
  .document :global(ol) {
    margin: 0 0 var(--space-3);
  }

  .document :global(ul),
  .document :global(ol) {
    padding-left: 1.25rem;
  }

  .document :global(li + li) {
    margin-top: var(--space-1);
  }

  .document :global(code) {
    padding: 0.1em 0.35em;
    border-radius: var(--radius-sm);
    background: var(--color-surface-2);
    font-family: var(--font-mono);
    font-size: 0.9em;
    overflow-wrap: anywhere;
  }

  .document :global(a) {
    overflow-wrap: anywhere;
  }

  /* Names in a table stay whole; the table scrolls sideways instead. */
  .document :global(td code),
  .document :global(th code) {
    white-space: nowrap;
    overflow-wrap: normal;
  }

  .document :global(hr) {
    margin: var(--space-5) 0;
    border: 0;
    border-top: 1px solid var(--color-border);
  }

  .document :global(.table-scroll) {
    margin: 0 0 var(--space-4);
    overflow-x: auto;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }

  .document :global(table) {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--font-size-sm);
  }

  .document :global(th),
  .document :global(td) {
    padding: var(--space-2) var(--space-3);
    border-bottom: 1px solid var(--color-border);
    text-align: left;
    vertical-align: top;
  }

  .document :global(thead th) {
    background: var(--color-surface-2);
    font-weight: 650;
  }

  .document :global(tbody tr:last-child > *) {
    border-bottom: 0;
  }

  .document :global(tbody th) {
    font-weight: 500;
  }
</style>
