<!--
  Help (#61, ADR-0116): a disclosure button and a short list of actions. Take
  the tour again, or see the keyboard controls in a dialog. On a phone's Bench,
  where there is no room for the site footer, it also holds the footer's links.
  Escape closes it.
-->
<script lang="ts">
  import { tick } from 'svelte';
  import { MediaQuery } from 'svelte/reactivity';
  import { m } from '../../paraglide/messages.js';
  import { SITE } from '../../site';
  import { KEYBOARD_KEYS } from '../bench/keyboard-keys';
  import FooterDialog from '../footer/FooterDialog.svelte';
  import FooterDocument from '../footer/FooterDocument.svelte';
  import { DOCUMENT_TITLES, POLICIES, type FooterDocumentName } from '../footer/documents';
  import { router } from '../router.svelte';
  import ToolIcon from '../ToolIcon.svelte';
  import { tour } from '../tour/tour-state.svelte';

  let open = $state(false);
  let button = $state<HTMLButtonElement | null>(null);
  /** The dialog the menu opened: the keyboard controls or one of the footer's documents. */
  let dialog = $state<'keys' | FooterDocumentName | null>(null);

  /** The same width the Shell pins the footer under the Bench from. */
  const wide = new MediaQuery('(min-width: 768px)');
  const footerHere = $derived(router.section === 'bench' && !wide.current);
  const version = __APP_VERSION__;

  function takeTour() {
    open = false;
    router.go('bench');
    tour.start();
  }

  /** Closes the menu, then opens the dialog, so focus goes back to Help when it closes. */
  async function show(name: 'keys' | FooterDocumentName) {
    open = false;
    button?.focus();
    await tick();
    dialog = name;
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && open) {
      open = false;
      button?.focus();
    }
  }

  function onFocusOut(event: FocusEvent & { currentTarget: HTMLElement }) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) open = false;
  }
</script>

<div class="help" role="presentation" onkeydown={onKeydown} onfocusout={onFocusOut}>
  <button
    type="button"
    aria-expanded={open}
    aria-controls="help-menu"
    data-testid="help-button"
    bind:this={button}
    onclick={() => (open = !open)}
  >
    {m['help.label']()}
  </button>
  {#if open}
    <ul id="help-menu">
      <li>
        <button type="button" data-testid="help-tour" onclick={takeTour}>
          <ToolIcon name="help" />
          {m['help.tour']()}
        </button>
      </li>
      <li>
        <button
          type="button"
          aria-haspopup="dialog"
          data-testid="help-keys"
          onclick={() => show('keys')}
        >
          <ToolIcon name="keyboard" />
          {m['bench.keys.button']()}
        </button>
      </li>
      {#if footerHere}
        <li class="group" data-testid="help-about">
          <span class="group-label" id="help-about-label">{m['footer.label']()}</span>
          <ul aria-labelledby="help-about-label">
            <li>
              <a href={SITE.repository} target="_blank" rel="noopener noreferrer">
                {m['footer.design']()}
                <span class="visually-hidden">{m['footer.designHint']()}</span>
              </a>
            </li>
            <li>
              <button type="button" aria-haspopup="dialog" onclick={() => show('changelog')}>
                {m['footer.version']({ version })}
                <span class="visually-hidden">{m['footer.versionHint']()}</span>
              </button>
            </li>
            {#each POLICIES as policy (policy.name)}
              <li>
                <button type="button" aria-haspopup="dialog" onclick={() => show(policy.name)}>
                  {policy.label()}
                </button>
              </li>
            {/each}
          </ul>
        </li>
      {/if}
    </ul>
  {/if}
</div>

<FooterDialog
  open={dialog !== null}
  title={dialog === 'keys' ? m['bench.keys.title']() : dialog ? DOCUMENT_TITLES[dialog]() : ''}
  onclose={() => (dialog = null)}
>
  {#if dialog === 'keys'}
    <ul class="keys" data-testid="help-keys-list">
      {#each KEYBOARD_KEYS as key, i (i)}
        <li>{key()}</li>
      {/each}
    </ul>
  {:else if dialog}
    {#key dialog}
      <FooterDocument name={dialog} />
    {/key}
  {/if}
</FooterDialog>

<style>
  .help {
    position: relative;
  }

  #help-menu {
    position: absolute;
    right: 0;
    top: calc(100% + var(--space-1));
    z-index: 60;
    min-width: 14rem;
    max-height: calc(100dvh - var(--size-nav) - var(--space-6));
    overflow-y: auto;
    margin: 0;
    padding: var(--space-1);
    list-style: none;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    box-shadow: var(--shadow-lg);
  }

  #help-menu ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  #help-menu button,
  #help-menu a {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    justify-content: flex-start;
    width: 100%;
    min-height: var(--size-target);
    padding: var(--space-2) var(--space-3);
    text-align: left;
    border: 0;
    border-radius: var(--radius-md);
    background: transparent;
    box-shadow: none;
    color: var(--color-text);
    font: inherit;
    text-decoration: none;
  }

  #help-menu button:hover,
  #help-menu a:hover {
    background: var(--color-surface-2);
  }

  /* The footer's links, on a phone's Bench: set apart under their own label. */
  .group {
    margin-top: var(--space-1);
    padding-top: var(--space-1);
    border-top: 1px solid var(--color-border);
  }

  .group-label {
    display: block;
    padding: var(--space-2) var(--space-3) var(--space-1);
    color: var(--color-text-muted);
    font-size: var(--font-size-xs);
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .keys {
    margin: 0;
    padding-left: var(--space-5);
    display: grid;
    gap: var(--space-2);
  }
</style>
