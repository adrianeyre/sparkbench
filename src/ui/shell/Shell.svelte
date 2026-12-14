<script lang="ts">
  import type { Snippet } from 'svelte';
  import { m } from '../../paraglide/messages.js';
  import type { LayoutFlags } from '../layout';
  import { sheet, type SheetName } from './sheet.svelte';
  import ResizeHandle from './ResizeHandle.svelte';
  import { MAX_SHARE, MIN_WIDTH_REM, sidePanels, type SidePanel } from './side-panels.svelte';

  interface Props {
    flags: LayoutFlags;
    nav?: Snippet;
    drawer?: Snippet;
    bench?: Snippet;
    panel?: Snippet;
    toolbar?: Snippet;
    statusbar?: Snippet;
    mission?: Snippet;
    footer?: Snippet;
    /**
     * A content page (Missions, Lessons …), named: the page and the footer after it scroll
     * together (ADR-0116). Null on the Bench, which fills the screen and doesn't scroll.
     */
    page?: string | null;
  }

  let {
    flags,
    nav,
    drawer,
    bench,
    panel,
    toolbar,
    statusbar,
    mission,
    footer,
    page = null,
  }: Props = $props();

  let scroller = $state<HTMLElement | null>(null);
  // A new page starts at its top.
  $effect(() => {
    void page;
    if (scroller) scroller.scrollTop = 0;
  });

  /** On narrow screens the drawer and panel are sheets opened from the Bench. */
  const openSheet = $derived(sheet.open);
  let drawerEl = $state<HTMLElement | null>(null);
  let panelEl = $state<HTMLElement | null>(null);
  /** The open sheet's height: the Parts/Properties pill rides just above it, so it can close it again. */
  let sheetHeight = $state(0);
  $effect(() => {
    const el = openSheet === 'drawer' ? drawerEl : openSheet === 'panel' ? panelEl : null;
    if (!el) {
      sheetHeight = 0;
      return;
    }
    const observer = new ResizeObserver(() => (sheetHeight = el.offsetHeight));
    observer.observe(el);
    sheetHeight = el.offsetHeight;
    return () => observer.disconnect();
  });
  let main = $state<HTMLElement | null>(null);

  const showDrawer = $derived(flags.drawer && drawer !== undefined);
  const showPanel = $derived(flags.panel && panel !== undefined);
  /**
   * A width dragged wider than the default, as an inline override of the size token.
   * Never more than 45% of the window (a width saved on a bigger screen), never below default.
   */
  function widthStyle(side: SidePanel, rem: number | null): string | undefined {
    if (rem === null) return undefined;
    const token = side === 'drawer' ? '--size-drawer' : '--size-panel';
    return `${token}: max(${MIN_WIDTH_REM[side]}rem, min(${rem}rem, ${MAX_SHARE * 100}vw))`;
  }
  const drawerStyle = $derived(widthStyle('drawer', sidePanels.drawerWidth));
  const panelStyle = $derived(widthStyle('panel', sidePanels.panelWidth));

  function skipToBench(event: MouseEvent) {
    // Move focus without touching location.hash, which holds `#c=…` share links.
    event.preventDefault();
    main?.focus();
  }

  function toggle(name: SheetName) {
    sheet.open = sheet.open === name ? null : name;
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && sheet.open) sheet.open = null;
  }
</script>

<svelte:window onkeydown={onKeydown} />

<div class="shell">
  {#if flags.bench}
    <a class="skip-link" href="#bench" onclick={skipToBench}>{m['app.skipLink']()}</a>
  {/if}

  {#if flags.nav && nav}
    <header class="region region-nav" data-region="nav">
      {@render nav()}
    </header>
  {/if}

  <!-- The body and the footer: on a content page they scroll as one, so the footer ends the page
       while staying outside <main>, a landmark of its own (ADR-0116). -->
  <div class="scroller" class:scrolls={page !== null} bind:this={scroller}>
    <div class="body">
      {#if showDrawer && drawer}
        <aside
          id="region-drawer"
          class="region region-drawer"
          class:sheet-open={openSheet === 'drawer'}
          data-region="drawer"
          bind:this={drawerEl}
          aria-label={m['drawer.label']()}
          style={drawerStyle}
        >
          <button type="button" class="sheet-close" onclick={() => (sheet.open = null)}>
            {m['app.sheet.close']()}
          </button>
          {@render drawer()}
        </aside>
        {#if !sidePanels.drawerCollapsed}
          <ResizeHandle side="drawer" controls="region-drawer" />
        {/if}
      {/if}

      {#if flags.bench}
        <main
          id="bench"
          class="region region-bench"
          data-region="bench"
          tabindex="-1"
          bind:this={main}
        >
          {#if flags.toolbar && toolbar}
            <div class="region region-toolbar" data-region="toolbar">
              {@render toolbar()}
            </div>
          {/if}
          {#if flags.mission && mission}
            <div class="region region-mission" data-region="mission">
              {@render mission()}
            </div>
          {/if}
          <div class="bench-content">
            <!-- Phones: Parts and Properties float at the foot of the Bench, in thumb's reach, rather than taking a row of their own (ADR-0116). -->
            {#if showDrawer || showPanel}
              <div
                class="sheet-bar"
                class:lifted={openSheet !== null}
                style:--sheet-height={`${sheetHeight}px`}
              >
                {#if showDrawer}
                  <button
                    type="button"
                    aria-expanded={openSheet === 'drawer'}
                    aria-controls="region-drawer"
                    onclick={() => toggle('drawer')}
                  >
                    {m['app.sheet.parts']()}
                  </button>
                {/if}
                {#if showPanel}
                  <button
                    type="button"
                    aria-expanded={openSheet === 'panel'}
                    aria-controls="region-panel"
                    onclick={() => toggle('panel')}
                  >
                    {m['app.sheet.properties']()}
                  </button>
                {/if}
              </div>
            {/if}
            {@render bench?.()}
          </div>
          {#if flags.statusbar && statusbar}
            <div class="region region-statusbar" data-region="statusbar">
              {@render statusbar()}
            </div>
          {/if}
        </main>
      {/if}

      {#if showPanel && panel}
        {#if !sidePanels.panelCollapsed}
          <ResizeHandle side="panel" controls="region-panel" />
        {/if}
        <aside
          id="region-panel"
          class="region region-panel"
          class:sheet-open={openSheet === 'panel'}
          class:collapsed={sidePanels.panelCollapsed}
          data-region="panel"
          bind:this={panelEl}
          aria-label={m['panel.label']()}
          style={panelStyle}
        >
          <button type="button" class="sheet-close" onclick={() => (sheet.open = null)}>
            {m['app.sheet.close']()}
          </button>
          <!-- Wide screens: the panel folds away to a strip, like the Parts drawer. -->
          <div class="panel-bar">
            <button
              type="button"
              class="panel-collapse"
              data-testid="panel-collapse"
              aria-expanded={!sidePanels.panelCollapsed}
              aria-controls="panel-content"
              aria-label={sidePanels.panelCollapsed ? m['panel.expand']() : m['panel.collapse']()}
              data-tooltip={sidePanels.panelCollapsed ? m['panel.expand']() : m['panel.collapse']()}
              onclick={() => sidePanels.toggle('panel')}
            >
              <span aria-hidden="true">{sidePanels.panelCollapsed ? '«' : '»'}</span>
            </button>
          </div>
          <div id="panel-content" class="panel-content">
            {@render panel()}
          </div>
        </aside>
      {/if}
    </div>

    {#if flags.footer && footer}
      {@render footer()}
    {/if}
  </div>
</div>

<style>
  .shell {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    overflow: hidden;
  }

  .skip-link {
    display: inline-flex;
    align-items: center;
    min-height: var(--size-target);
    position: absolute;
    left: var(--space-2);
    top: -100px;
    z-index: 100;
    padding: var(--space-2) var(--space-3);
    background: var(--color-accent);
    color: var(--color-accent-text);
    border-radius: var(--radius-sm);
  }

  .skip-link:focus {
    top: var(--space-2);
  }

  .region-nav {
    flex: none;
    border-bottom: 1px solid var(--color-border);
    background: var(--color-surface);
  }

  .scroller {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
    overflow: hidden;
  }

  .body {
    flex: 1;
    display: flex;
    min-height: 0;
    min-width: 0;
  }

  /* A content page: it grows with its content, and the footer follows it. */
  .scroller.scrolls {
    overflow-y: auto;
  }

  .scroller.scrolls .body {
    flex: 1 0 auto;
  }

  .scroller.scrolls .bench-content {
    container-type: normal;
  }

  .region-drawer,
  .region-panel {
    flex: none;
    overflow: auto;
    background: var(--color-surface);
  }

  .region-drawer {
    border-right: 1px solid var(--color-border);
  }

  .region-panel {
    width: var(--size-panel);
    border-left: 1px solid var(--color-border);
  }

  .panel-bar {
    display: flex;
    justify-content: flex-start;
    padding: var(--space-2) var(--space-3) 0;
  }

  .panel-collapse {
    min-width: var(--size-target);
    padding-inline: var(--space-2);
  }

  @media (min-width: 768px) {
    .region-panel.collapsed {
      width: auto;
    }

    .region-panel.collapsed .panel-bar {
      padding-bottom: var(--space-2);
    }

    .region-panel.collapsed .panel-content {
      display: none;
    }
  }

  .region-bench {
    position: relative;
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
  }

  .region-bench:focus {
    outline: none;
  }

  .region-bench:focus-visible {
    outline: 3px solid var(--color-focus);
    outline-offset: -3px;
  }

  .bench-content {
    position: relative;
    flex: 1;
    /* Lets the camera dock (App.svelte) drop into a row under a short Bench. */
    container: bench / size;
    display: flex;
    flex-direction: column;
    /* The Bench never collapses: when the toolbars and a Mission take the room, the Mission panel scrolls. */
    min-height: min(12rem, 35vh);
    min-width: 0;
  }

  .region-toolbar {
    flex: none;
    border-bottom: 1px solid var(--color-border);
    background: var(--color-surface);
  }

  .region-mission {
    flex: 0 1 auto;
    min-height: 0;
    overflow-y: auto;
    border-bottom: 1px solid var(--color-border);
    background: var(--color-surface);
  }

  .region-statusbar {
    flex: none;
    min-height: var(--size-statusbar);
    border-top: 1px solid var(--color-border);
    background: var(--color-surface);
    font-size: var(--font-size-sm);
  }

  .sheet-bar,
  .sheet-close {
    display: none;
  }

  /* Phones: the side menus are sheets with their own Close button, so no folding or resizing. */
  @media (max-width: 767.98px) {
    .body > :global(.handle),
    .panel-bar {
      display: none;
    }
  }

  @media (max-width: 767.98px) {
    .sheet-bar {
      position: absolute;
      left: 50%;
      bottom: max(var(--space-3), env(safe-area-inset-bottom));
      z-index: 20;
      display: flex;
      gap: var(--space-1);
      padding: var(--space-1);
      transform: translateX(-50%);
      border: 1px solid var(--color-border);
      border-radius: 999px;
      background: var(--color-surface);
      box-shadow: var(--shadow-md);
    }

    /* A sheet is open: the pill rides above it, over the Bench, so its toggle can close it again. */
    .sheet-bar.lifted {
      position: fixed;
      bottom: calc(var(--site-footer-height, 0px) + var(--sheet-height, 0px) + var(--space-2));
      z-index: 51;
    }

    .sheet-bar button {
      border-radius: 999px;
      border-color: transparent;
      box-shadow: none;
      font-weight: 600;
    }

    .sheet-bar button[aria-expanded='true'] {
      background: var(--color-accent-soft);
      color: var(--color-accent);
    }

    .sheet-bar button,
    .sheet-close {
      padding: var(--space-2) var(--space-4);
      min-height: max(44px, var(--size-target));
    }

    .sheet-close {
      display: block;
      margin: var(--space-2) var(--space-2) 0 auto;
    }

    .region-drawer,
    .region-panel {
      position: fixed;
      left: 0;
      right: 0;
      /* Above the site footer, never over it (WCAG 2.4.11). */
      bottom: var(--site-footer-height, 0px);
      z-index: 50;
      width: auto;
      max-height: 55vh;
      border: 0;
      border-top: 1px solid var(--color-border);
      border-radius: var(--radius-lg) var(--radius-lg) 0 0;
      box-shadow: 0 -8px 24px var(--color-shadow);
      transform: translateY(100%);
      visibility: hidden;
      transition:
        transform 200ms ease,
        visibility 200ms;
    }

    .region-drawer.sheet-open,
    .region-panel.sheet-open {
      transform: none;
      visibility: visible;
    }
  }

  /* Reduced motion (#109): the Settings choice, which defaults to prefers-reduced-motion. */
  :global(html[data-motion='reduced']) .region-drawer,
  :global(html[data-motion='reduced']) .region-panel {
    transition: none;
  }
</style>
