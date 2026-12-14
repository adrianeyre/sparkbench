<!--
  The site footer (ADR-0039, ADR-0116): the design credit (the source on
  GitHub), the version, which opens the changelog, and the policies, each
  opened in a modal dialog. On a content page it ends the page and scrolls with
  it; on the Bench, on wide screens, it is pinned to the bottom of the screen.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { SITE } from '../../site';
  import FooterDialog from './FooterDialog.svelte';
  import FooterDocument from './FooterDocument.svelte';
  import {
    DOCUMENT_TITLES as titles,
    POLICIES as policies,
    type FooterDocumentName,
  } from './documents';

  interface Props {
    /** Pinned to the bottom of the screen (the Bench), rather than ending a page that scrolls. */
    pinned?: boolean;
  }
  let { pinned = true }: Props = $props();

  const version = __APP_VERSION__;
  let open = $state<FooterDocumentName | null>(null);
  let footer = $state<HTMLElement | null>(null);

  // Publishes the footer's height as `--site-footer-height`, so the phone
  // sheets that slide up from the bottom stop above it rather than hiding it
  // (WCAG 2.4.11). It wraps onto more lines on narrow screens, so it is
  // measured rather than assumed.
  $effect(() => {
    const element = footer;
    if (!pinned || !element || typeof ResizeObserver === 'undefined') return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() => {
      root.style.setProperty('--site-footer-height', `${element.offsetHeight}px`);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--site-footer-height');
    };
  });
</script>

<footer class="footer" class:pinned data-testid="site-footer" bind:this={footer}>
  <nav aria-label={m['footer.label']()}>
    <ul>
      <li>
        <a class="link strong" href={SITE.repository} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
            <path
              fill="currentColor"
              d="M12 .5a11.5 11.5 0 0 0-3.64 22.42c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.73 1.27 3.4.97.1-.76.41-1.27.74-1.56-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.2-3.1-.12-.29-.52-1.46.11-3.05 0 0 .98-.31 3.2 1.18a11.1 11.1 0 0 1 5.82 0c2.22-1.5 3.2-1.18 3.2-1.18.63 1.59.23 2.76.11 3.05.75.81 1.2 1.84 1.2 3.1 0 4.43-2.7 5.41-5.26 5.69.42.36.8 1.08.8 2.18v3.23c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z"
            />
          </svg>
          {m['footer.design']()}
          <span class="visually-hidden">{m['footer.designHint']()}</span>
        </a>
      </li>
      <li>
        <button
          type="button"
          class="link version"
          aria-haspopup="dialog"
          data-testid="footer-version"
          onclick={() => (open = 'changelog')}
        >
          {m['footer.version']({ version })}
          <span class="visually-hidden">{m['footer.versionHint']()}</span>
        </button>
      </li>
      {#each policies as policy (policy.name)}
        <li>
          <button
            type="button"
            class="link"
            aria-haspopup="dialog"
            data-testid="footer-{policy.name}"
            onclick={() => (open = policy.name)}
          >
            {policy.label()}
          </button>
        </li>
      {/each}
    </ul>
  </nav>

  <FooterDialog
    open={open !== null}
    title={open ? titles[open]() : ''}
    onclose={() => (open = null)}
  >
    {#if open}
      {#key open}
        <FooterDocument name={open} />
      {/key}
    {/if}
  </FooterDialog>
</footer>

<style>
  .footer {
    flex: none;
    border-top: 1px solid var(--color-border);
    background: var(--color-surface);
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
    padding: var(--space-1) var(--space-4);
    padding-bottom: max(var(--space-1), env(safe-area-inset-bottom));
    padding-inline: max(var(--space-4), env(safe-area-inset-left))
      max(var(--space-4), env(safe-area-inset-right));
  }

  /* On the Bench: above the 3D view's overlays. */
  .pinned {
    position: relative;
    z-index: 10;
  }

  /* Ending a content page: a little more room, as the page's last word. */
  .footer:not(.pinned) {
    padding-block: var(--space-3) max(var(--space-3), env(safe-area-inset-bottom));
  }

  ul {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0 var(--space-4);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: flex;
  }

  /* Text links and buttons alike: muted, darker and underlined on hover, and at least 24 px tall (WCAG 2.5.8). */
  .link {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    min-height: 28px;
    padding: 0 var(--space-1);
    border: 0;
    border-radius: var(--radius-sm);
    background: none;
    color: var(--color-text-muted);
    font: inherit;
    text-decoration: none;
    text-underline-offset: 0.2em;
    cursor: pointer;
    transition: color var(--duration-fast) var(--ease-out);
  }

  .link:hover {
    color: var(--color-text);
    text-decoration: underline;
  }

  .strong {
    font-weight: 600;
  }

  .version {
    font-variant-numeric: tabular-nums;
  }

  /* Fingers get bigger targets (#107), so the footer packs tighter around them. */
  @media (pointer: coarse) {
    .link {
      min-height: var(--size-target);
    }

    ul {
      gap: 0 var(--space-3);
    }
  }

  @media print {
    .footer {
      display: none;
    }
  }
</style>
